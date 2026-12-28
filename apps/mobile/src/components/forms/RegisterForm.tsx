import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { useAuth } from "@/context/auth-context";
import { router } from "expo-router";
import {
  loginSchema,
  LoginSchema,
  registerSchema,
  RegisterSchema,
  UserRole,
} from "@food-delivery/types";

const ROLES = [
  { label: "Customer", value: UserRole.CUSTOMER },
  { label: "Restaurant Owner", value: UserRole.RESTAURANT_OWNER },
  { label: "Driver", value: UserRole.DRIVER },
];

const RegisterForm = () => {
  const { register } = useAuth();
  const form = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      role: "CUSTOMER",
      email: "",
      password: "",
    },
  });
  const handleLogin: SubmitHandler<RegisterSchema> = async (data) => {
    try {
      await register(data);
    } catch (err) {
      console.log("err", err);
      Alert.alert("Login Failed", "Invalid email or password");
    }
  };
  const isLoading = form.formState.isSubmitting;
  const errors = form.formState.errors;
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <Controller
        control={form.control}
        rules={{
          required: true,
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            placeholder="First Name"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            style={styles.input}
          />
        )}
        name="firstName"
      />
      {errors.firstName && <Text>This is required.</Text>}
      <Controller
        control={form.control}
        rules={{
          required: true,
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            placeholder="Last Name"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            style={styles.input}
          />
        )}
        name="lastName"
      />
      {errors.lastName && <Text>This is required.</Text>}
      <Controller
        control={form.control}
        rules={{
          required: true,
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            placeholder="Email"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        )}
        name="email"
      />
      {errors.email && <Text>This is required.</Text>}
      <Controller
        control={form.control}
        rules={{
          required: true,
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            placeholder="Password"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            style={styles.input}
            secureTextEntry
          />
        )}
        name="password"
      />
      {errors.password && <Text>This is required.</Text>}
      <Text style={styles.label}>I am a...</Text>

      <Controller
        control={form.control}
        name="role"
        render={({ field: { onChange, value } }) => (
          <View style={styles.roleContainer}>
            {ROLES.map((r) => (
              <Pressable
                key={r.value}
                style={[
                  styles.roleButton,
                  value === r.value && styles.roleButtonActive,
                ]}
                onPress={() => onChange(r.value)}
              >
                <Text
                  style={[
                    styles.roleText,
                    value === r.value && styles.roleTextActive,
                  ]}
                >
                  {r.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      />

      {form.formState.errors.role && (
        <Text style={{ color: "red" }}>
          {form.formState.errors.role.message}
        </Text>
      )}
      <Pressable
        style={styles.button}
        onPress={form.handleSubmit(handleLogin)}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Register</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.push("/login")}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </Pressable>
    </ScrollView>
  );
};

export default RegisterForm;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 32 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
    fontSize: 16,
  },
  label: { fontSize: 16, fontWeight: "500", marginBottom: 12 },
  roleContainer: { flexDirection: "row", gap: 8, marginBottom: 24 },
  roleButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },
  roleButtonActive: { backgroundColor: "#FF6B35", borderColor: "#FF6B35" },
  roleText: { fontSize: 13, color: "#666" },
  roleTextActive: { color: "#fff", fontWeight: "600" },
  button: {
    backgroundColor: "#FF6B35",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginBottom: 16,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  link: { textAlign: "center", color: "#FF6B35" },
});
