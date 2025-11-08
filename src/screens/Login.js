import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Login({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);

  // Seed automático só no desenvolvimento (facilita o teste)
  useEffect(() => {
    if (__DEV__) {
      (async () => {
        try {
          const raw = await AsyncStorage.getItem("users");
          if (!raw) {
            const seed = [
              { id: "dev-1", name: "Usuário Dev", email: "dev@dev.com", password: "123456" },
            ];
            await AsyncStorage.setItem("users", JSON.stringify(seed));
            console.log("Dev: usuário seed criado", seed);
          } else {
            console.log("Dev: users existentes ->", JSON.parse(raw));
          }
        } catch (e) {
          console.error("Dev seed error", e);
        }
      })();
    }
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Erro", "Preencha e-mail e senha.");
      return;
    }

    setLoading(true);
    try {
      console.log("Tentativa de login:", { email });
      const existingUsers = await AsyncStorage.getItem("users");
      console.log("Raw users from storage:", existingUsers);
      const users = existingUsers ? JSON.parse(existingUsers) : [];

      if (!users || users.length === 0) {
        setLoading(false);
        Alert.alert("Nenhum usuário", "Nenhum usuário cadastrado. Crie uma conta.", [
          { text: "OK", onPress: () => navigation.navigate("Register") },
        ]);
        return;
      }

      const user = users.find(
        (u) =>
          String(u.email).toLowerCase() === String(email).toLowerCase() && u.password === password
      );

      if (!user) {
        setLoading(false);
        Alert.alert("Erro", "Email ou senha incorretos.");
        return;
      }

      await AsyncStorage.setItem("currentUser", JSON.stringify(user));

      navigation.reset({
        index: 0,
        routes: [{ name: "Dashboard" }],
      });
    } catch (err) {
      console.error("login error (catch)", err);
      Alert.alert("Erro", "Ocorreu um erro ao fazer login. Veja console/Metro para detalhes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.screen}>
        <View style={styles.card}>
          <Text style={styles.appTitle}>Poupa+</Text>

          <Text style={styles.welcome}>Bem vindo!</Text>

          <Text style={styles.label}>Login:</Text>
          <TextInput
            style={styles.input}
            placeholder="Email:"
            placeholderTextColor="#8a8a8a"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={[styles.label, { marginTop: 12 }]}>Senha:</Text>
          <View style={styles.passwordRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginRight: 8 }]}
              placeholder="Senha:"
              placeholderTextColor="#8a8a8a"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={secure}
            />
            <TouchableOpacity onPress={() => setSecure((s) => !s)} style={styles.eyeBtn}>
              <Text style={styles.eyeText}>{secure ? "👁" : "🙈"}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Entrar</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={styles.link}>esqueceu a senha?</Text>
          </TouchableOpacity>

          <View style={styles.row}>
            <Text style={styles.smallText}>Não tem uma conta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={styles.link}>Criar conta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#f7f7f7",
  },
  card: {
    width: "92%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  appTitle: {
    alignSelf: "flex-start",
    fontSize: 25,
    color: "#444343ff",
    marginBottom: 6,
  },
  welcome: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 18,
    textAlign: "center",
  },
  label: {
    alignSelf: "flex-start",
    fontSize: 14,
    color: "#444",
    marginBottom: 6,
  },
  input: {
    width: "100%",
    backgroundColor: "#e9e9e9",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    fontSize: 14,
    color: "#222",
  },
  passwordRow: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
  },
  eyeBtn: {
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  eyeText: {
    fontSize: 18,
  },
  primaryBtn: {
    marginTop: 18,
    backgroundColor: "#2e7d32",
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  primaryBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  link: {
    color: "#1877f2",
    marginTop: 12,
    textDecorationLine: "underline",
  },
  row: {
    flexDirection: "row",
    marginTop: 12,
    alignItems: "center",
  },
  smallText: {
    color: "#666",
  },
});