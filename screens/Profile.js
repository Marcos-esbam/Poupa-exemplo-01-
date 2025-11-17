import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";

export default function Profile({ navigation }) {
  const [sistema, setSistema] = useState("");
  const [idioma, setIdioma] = useState("");
  const [moeda, setMoeda] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.headerText}>Informações Pessoais</Text>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => setIsEditing(!isEditing)}
          >
            <Text style={styles.editButtonText}>
              {isEditing ? "Salvar" : "Editar"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Perfil */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>M</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Maria Silva</Text>
            <Text style={styles.profileEmail}>maria@exemple.com</Text>
          </View>
        </View>

        {/* Campos de Informação */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Nome completo</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Nome Completo"
              placeholderTextColor="#8a8a8a"
              editable={isEditing}
              value="Maria Silva"
            />
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#8a8a8a"
              editable={false}
              value="maria@exemple.com"
            />
          </View>
        </View>

        {/* Seção de Preferências */}
        <View style={styles.preferencesHeader}>
          <Text style={styles.sectionTitle}>Preferências</Text>
          <Text style={styles.sectionSubtitle}>
            Configure idioma, moeda e aparência
          </Text>
        </View>

        {/* Pickers */}
        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Sistema</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={sistema}
              onValueChange={setSistema}
              style={styles.picker}
              enabled={isEditing}
            >
              <Picker.Item label="Claro" value="light" />
              <Picker.Item label="Escuro" value="dark" />
            </Picker>
          </View>
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Idioma</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={idioma}
              onValueChange={setIdioma}
              style={styles.picker}
              enabled={isEditing}
            >
              <Picker.Item label="Português (BRL)" value="pt-BR" />
              <Picker.Item label="English (US)" value="en-US" />
            </Picker>
          </View>
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Moeda</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={moeda}
              onValueChange={setMoeda}
              style={styles.picker}
              enabled={isEditing}
            >
              <Picker.Item label="Real (R$)" value="BRL" />
              <Picker.Item label="Dollar ($)" value="USD" />
            </Picker>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2e7d32",
  },
  editButton: {
    backgroundColor: "#2e7d32",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editButtonText: {
    color: "white",
    fontWeight: "600",
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#2e7d32",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 24,
    color: "white",
    fontWeight: "bold",
  },
  profileInfo: {
    marginLeft: 16,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "600",
  },
  profileEmail: {
    fontSize: 14,
    color: "#666",
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: "#444",
    marginBottom: 8,
  },
  inputWrapper: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  input: {
    padding: 12,
    fontSize: 16,
  },
  preferencesHeader: {
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#2e7d32",
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  pickerContainer: {
    marginBottom: 16,
  },
  pickerWrapper: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    overflow: "hidden",
  },
  picker: {
    height: 50,
    width: "100%",
  },
});