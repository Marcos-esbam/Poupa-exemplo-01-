// Exemplo: src/screens/Transactions.js (repita para outros se necessário)
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

const CATEGORIES = {
  income: ["Salário", "Freelance", "Investimento", "Outro"],
  expense: ["Alimentação", "Transporte", "Lazer", "Saúde", "Educação", "Outros"],
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("all"); // all | income | expense
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form state
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Alimentação");
  const [description, setDescription] = useState("");
  const [value, setValue] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const loadTransactions = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem("transactions");
      const list = stored ? JSON.parse(stored) : [];
      setTransactions(list);
    } catch (err) {
      console.error("loadTransactions", err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [loadTransactions])
  );

  const parseNumber = (str) =>
    Number(String(str).replace(/\./g, "").replace(",", ".")) || 0;

  const handleAddTransaction = async () => {
    if (!description.trim() || !value.trim()) {
      Alert.alert("Erro", "Preencha descrição e valor");
      return;
    }

    const numValue = parseNumber(value);
    if (numValue <= 0) {
      Alert.alert("Erro", "Valor deve ser maior que zero");
      return;
    }

    try {
      let updated = [...transactions];

      if (editingId) {
        // Editar
        updated = updated.map((t) =>
          t.id === editingId
            ? {
                ...t,
                type,
                category,
                description: description.trim(),
                value: numValue,
                date,
              }
            : t
        );
      } else {
        // Criar nova
        const newTransaction = {
          id: Date.now().toString(),
          type,
          category,
          description: description.trim(),
          value: numValue,
          date,
        };
        updated = [newTransaction, ...transactions];
      }

      await AsyncStorage.setItem("transactions", JSON.stringify(updated));
      setTransactions(updated);

      // Reset form
      setType("expense");
      setCategory("Alimentação");
      setDescription("");
      setValue("");
      setDate(new Date().toISOString().split("T")[0]);
      setEditingId(null);
      setModalVisible(false);

      Alert.alert("Sucesso", editingId ? "Transação atualizada" : "Transação criada");
    } catch (err) {
      console.error("saveTransaction", err);
      Alert.alert("Erro", "Não foi possível salvar");
    }
  };

  const handleEdit = (transaction) => {
    setEditingId(transaction.id);
    setType(transaction.type);
    setCategory(transaction.category);
    setDescription(transaction.description);
    setValue(String(transaction.value));
    setDate(transaction.date);
    setModalVisible(true);
  };

  const handleDelete = (id) => {
    Alert.alert("Confirmar", "Excluir esta transação?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            const updated = transactions.filter((t) => t.id !== id);
            await AsyncStorage.setItem("transactions", JSON.stringify(updated));
            setTransactions(updated);
          } catch (err) {
            console.error("deleteTransaction", err);
            Alert.alert("Erro", "Não foi possível excluir");
          }
        },
      },
    ]);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingId(null);
    setType("expense");
    setCategory("Alimentação");
    setDescription("");
    setValue("");
    setDate(new Date().toISOString().split("T")[0]);
  };

  const filteredTransactions = transactions.filter((t) => {
    if (filter === "all") return true;
    return t.type === filter;
  });

  const totals = {
    income: transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.value, 0),
    expense: transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.value, 0),
  };

  const renderTransaction = ({ item }) => (
    <View style={styles.transactionCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.transactionTitle}>{item.description}</Text>
        <View style={styles.transactionMeta}>
          <Text style={styles.transactionCategory}>{item.category}</Text>
          <Text style={styles.transactionDate}>{item.date}</Text>
        </View>
      </View>
      <Text
        style={[
          styles.transactionValue,
          item.type === "income" ? styles.incomeValue : styles.expenseValue,
        ]}
      >
        {item.type === "income" ? "+" : "-"} R$ {item.value.toFixed(2)}
      </Text>
      <View style={styles.transactionActions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => handleEdit(item)}
        >
          <Text style={styles.editIcon}>✎</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.deleteIcon}>🗑</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Transações</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addBtnText}>+ Adicionar</Text>
        </TouchableOpacity>
      </View>

      {/* Totals */}
      <View style={styles.totalsRow}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Receitas</Text>
          <Text style={styles.incomeValue}>
            R$ {totals.income.toFixed(2)}
          </Text>
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Despesas</Text>
          <Text style={styles.expenseValue}>
            R$ {totals.expense.toFixed(2)}
          </Text>
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Saldo</Text>
          <Text
            style={[
              styles.balanceValue,
              totals.income - totals.expense >= 0
                ? styles.incomeValue
                : styles.expenseValue,
            ]}
          >
            R$ {(totals.income - totals.expense).toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        <TouchableOpacity
          style={[styles.filterBtn, filter === "all" && styles.filterActive]}
          onPress={() => setFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "all" && styles.filterTextActive,
            ]}
          >
            Todos
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, filter === "income" && styles.filterActive]}
          onPress={() => setFilter("income")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "income" && styles.filterTextActive,
            ]}
          >
            Receitas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, filter === "expense" && styles.filterActive]}
          onPress={() => setFilter("expense")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "expense" && styles.filterTextActive,
            ]}
          >
            Despesas
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhuma transação encontrada</Text>
        }
      />

      {/* Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Editar Transação" : "Nova Transação"}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <Text style={styles.label}>Tipo</Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={type}
                  onValueChange={setType}
                  style={styles.picker}
                >
                  <Picker.Item label="Despesa" value="expense" />
                  <Picker.Item label="Receita" value="income" />
                </Picker>
              </View>

              <Text style={styles.label}>Categoria</Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={category}
                  onValueChange={setCategory}
                  style={styles.picker}
                >
                  {(type === "income"
                    ? CATEGORIES.income
                    : CATEGORIES.expense
                  ).map((cat) => (
                    <Picker.Item key={cat} label={cat} value={cat} />
                  ))}
                </Picker>
              </View>

              <Text style={styles.label}>Descrição</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Compras no mercado"
                value={description}
                onChangeText={setDescription}
              />

              <Text style={styles.label}>Valor</Text>
              <TextInput
                style={styles.input}
                placeholder="0,00"
                keyboardType="numeric"
                value={value}
                onChangeText={(v) => setValue(v.replace(/[^\d.,]/g, ""))}
              />

              <Text style={styles.label}>Data</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                value={date}
                onChangeText={setDate}
              />

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleAddTransaction}
              >
                <Text style={styles.saveBtnText}>
                  {editingId ? "Atualizar" : "Adicionar"}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f7f7" },
  header: {
    padding: 16,
    paddingTop: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 20, fontWeight: "700", color: "#2e7d32" },
  addBtn: {
    backgroundColor: "#2e7d32",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  addBtnText: { color: "#fff", fontWeight: "600", fontSize: 12 },

  totalsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  totalCard: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  totalLabel: { color: "#666", fontSize: 12 },
  incomeValue: { color: "#2e7d32", fontWeight: "700", marginTop: 4 },
  expenseValue: { color: "#c62828", fontWeight: "700", marginTop: 4 },
  balanceValue: { fontWeight: "700", marginTop: 4, fontSize: 14 },

  filters: { flexDirection: "row", padding: 16, gap: 8 },
  filterBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e6e6e6",
  },
  filterActive: { backgroundColor: "#2e7d32" },
  filterText: { color: "#333", fontWeight: "600", fontSize: 12 },
  filterTextActive: { color: "#fff" },

  transactionCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eee",
    flexDirection: "row",
    alignItems: "center",
  },
  transactionTitle: { fontSize: 14, fontWeight: "600" },
  transactionMeta: { flexDirection: "row", marginTop: 4, gap: 8 },
  transactionCategory: { color: "#666", fontSize: 12 },
  transactionDate: { color: "#999", fontSize: 12 },
  transactionValue: { fontSize: 14, fontWeight: "700", marginHorizontal: 8 },
  transactionActions: { flexDirection: "row", gap: 6 },
  editBtn: {
    backgroundColor: "#e3f2fd",
    padding: 6,
    borderRadius: 6,
  },
  editIcon: { fontSize: 14, color: "#1976d2" },
  deleteBtn: {
    backgroundColor: "#ffebee",
    padding: 6,
    borderRadius: 6,
  },
  deleteIcon: { fontSize: 14 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  closeBtn: { fontSize: 20, color: "#999" },
  modalForm: { padding: 16 },
  label: { fontSize: 13, color: "#444", marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: "#f0f0f0",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    fontSize: 14,
  },
  pickerWrap: {
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    overflow: "hidden",
  },
  picker: { height: 44, width: "100%" },
  saveBtn: {
    backgroundColor: "#2e7d32",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },
  saveBtnText: { color: "#fff", fontWeight: "700" },
  empty: { padding: 20, textAlign: "center", color: "#666" },
});