import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function NewGoal({ navigation }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [dueDate, setDueDate] = useState("");

  const parseNumber = (str) =>
    Number(String(str).replace(/\./g, "").replace(",", ".")) || 0;

  const onCreate = async () => {
    if (!title.trim()) {
      Alert.alert("Atenção", "Informe o título da meta.");
      return;
    }
    const targetNumber = parseNumber(targetValue);
    if (!targetNumber || targetNumber <= 0) {
      Alert.alert("Atenção", "Informe um valor alvo válido.");
      return;
    }

    try {
      const stored = await AsyncStorage.getItem("goals");
      const goals = stored ? JSON.parse(stored) : [];

      const newGoal = {
        id: Date.now().toString(),
        title: title.trim(),
        description: description.trim(),
        target: targetNumber,
        current: parseNumber(currentValue),
        status: status || "active",
        category: category || "outro",
        priority: priority || "medium",
        dueDate: dueDate || "",
      };

      const updated = [newGoal, ...goals];
      await AsyncStorage.setItem("goals", JSON.stringify(updated));

      Alert.alert("Sucesso", "Meta criada com sucesso.", [
        { text: "OK", onPress: () => navigation.navigate("Goals") },
      ]);
    } catch (err) {
      console.error("saveGoal", err);
      Alert.alert("Erro", "Não foi possível salvar a meta. Tente novamente.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.screen}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.iconCircle} />
            <Text style={styles.title}>Nova Meta</Text>
          </View>

          <Text style={styles.label}>Título da Meta *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Reserva de Emergência"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Descrição</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Descreva sua Meta..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />

          <Text style={styles.label}>Valor Alvo *</Text>
          <TextInput
            style={styles.input}
            placeholder="R$ 0,00"
            keyboardType="numeric"
            value={targetValue}
            onChangeText={(t) => setTargetValue(t.replace(/[^\d.,]/g, ""))}
          />

          <Text style={styles.label}>Valor Atual</Text>
          <TextInput
            style={styles.input}
            placeholder="R$ 0,00"
            keyboardType="numeric"
            value={currentValue}
            onChangeText={(t) => setCurrentValue(t.replace(/[^\d.,]/g, ""))}
          />

          <Text style={styles.label}>Status</Text>
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={status}
              onValueChange={setStatus}
              style={styles.picker}
            >
              <Picker.Item label="Selecione um Status" value="" />
              <Picker.Item label="Ativa" value="active" />
              <Picker.Item label="Pausada" value="paused" />
              <Picker.Item label="Concluída" value="completed" />
            </Picker>
          </View>

          <Text style={styles.label}>Categoria</Text>
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={category}
              onValueChange={setCategory}
              style={styles.picker}
            >
              <Picker.Item label="Poupança" value="poupanca" />
              <Picker.Item label="Viagem" value="viagem" />
              <Picker.Item label="Emergência" value="emergencia" />
              <Picker.Item label="Outro" value="outro" />
            </Picker>
          </View>

          <Text style={styles.label}>Prioridade</Text>
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={priority}
              onValueChange={setPriority}
              style={styles.picker}
            >
              <Picker.Item label="Baixa" value="low" />
              <Picker.Item label="Média" value="medium" />
              <Picker.Item label="Alta" value="high" />
            </Picker>
          </View>

          <Text style={styles.label}>Data Limite</Text>
          <TextInput
            style={styles.input}
            placeholder="Selecione uma data (ex: 2025-12-31)"
            value={dueDate}
            onChangeText={setDueDate}
          />
          <Text style={styles.hint}>Obs: substitua por DatePicker para melhor UX</Text>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.createBtn} onPress={onCreate}>
              <Text style={styles.createText}>Criar Meta</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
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
    padding: 16,
    backgroundColor: "#f7f7f7",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#e6f4ea",
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2e7d32",
  },
  label: {
    marginTop: 10,
    fontSize: 13,
    color: "#444",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#f0f0f0",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    fontSize: 14,
    color: "#222",
  },
  textArea: {
    height: 90,
    textAlignVertical: "top",
  },
  pickerWrap: {
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    overflow: "hidden",
  },
  picker: {
    height: 44,
    width: "100%",
  },
  hint: {
    fontSize: 12,
    color: "#888",
    marginTop: 6,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  createBtn: {
    backgroundColor: "#2e7d32",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
    alignItems: "center",
  },
  createText: {
    color: "#fff",
    fontWeight: "600",
  },
  cancelBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cfcfcf",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: "#444",
    fontWeight: "600",
  },
});