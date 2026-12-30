import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { IEnvironment } from 'src/configration/environment.interface';
import { orders } from 'src/db/schema';
import { OrdersGateway } from 'src/gateway/order.gateway';
import Stripe from 'stripe';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    @Inject('DB') private readonly db: NodePgDatabase,
    private readonly config: ConfigService<IEnvironment>,
    private orderGateway: OrdersGateway,
  ) {
    this.stripe = new Stripe(config.getOrThrow('stripe_secret_key'));
  }

  async createPaymentIntent(orderId: string, customerId: string) {
    const [order] = await this.db
      .select()
      .from(orders)
      .where(eq(orders?.id, orderId));
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    if (order?.customerId !== customerId) {
      throw new NotFoundException('Order not found');
    }
    if (order.status !== 'PENDING') {
      throw new BadRequestException('Order is no longer pending');
    }
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(parseFloat(order?.totalAmount) * 100),
      currency: 'usd',
      metadata: {
        orderId: order?.id,
      },
    });
    await this.db
      .update(orders)
      .set({
        stripePaymentIntentId: paymentIntent?.id,
      })
      .where(eq(orders?.id, orderId));
    return { clientSecret: paymentIntent?.client_secret };
  }

  async handleWebhook(rawBody: Buffer, signature: string) {
    let event: ReturnType<typeof this.stripe.webhooks.constructEvent>;
    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.config.getOrThrow('stripe_webhook_secret'),
      );
    } catch {
      throw new BadRequestException('Invalid webhook signature');
    }
    if (event.type === 'payment_intent.succeeded') {
      type StripePaymentIntent = Awaited<
        ReturnType<typeof this.stripe.paymentIntents.create>
      >;
      const paymentIntent = event.data.object as StripePaymentIntent;
      const [order] = await this.db
        .select()
        .from(orders)
        .where(eq(orders?.stripePaymentIntentId, paymentIntent?.id));
      if (!order) return { received: true }; // order not found — ignore

      // idempotency check — skip if already confirmed (Stripe can resend webhooks)
      if (order.status === 'CONFIRMED') return { received: true };
      const [updated] = await this.db
        .update(orders)
        .set({ status: 'CONFIRMED', updatedAt: new Date() })
        .where(eq(orders.id, order.id))
        .returning();
      this.orderGateway.emitOrderUpdate(updated);
    }
    return { received: true }; // always return 200 to Stripe
  }
}
