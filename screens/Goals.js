import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  RefreshControl,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

export default function Goals({ navigation }) {
  const [filter, setFilter] = useState("all");
  const [goals, setGoals] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadGoals = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem("goals");
      const list = stored ? JSON.parse(stored) : [];
      console.log("Goals loaded:", list);
      setGoals(list);
      setRefreshing(false);
    } catch (err) {
      console.error("loadGoals error", err);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [loadGoals])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadGoals();
  }, [loadGoals]);

  const totals = useMemo(() => {
    const active = goals.filter((g) => g.status === "active").length;
    const completed = goals.filter((g) => g.status === "completed").length;
    return { total: goals.length, active, completed };
  }, [goals]);

  const filteredGoals = goals.filter((g) => {
    if (filter === "all") return true;
    if (filter === "active") return g.status === "active";
    if (filter === "completed") return g.status === "completed";
    return true;
  });

  const handleDelete = (id) => {
    Alert.alert("Confirmar", "Deseja excluir esta meta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            console.log("Deletando meta com ID:", id);
            const updated = goals.filter((g) => g.id !== id);
            console.log("Goals após delete:", updated);
            
            await AsyncStorage.setItem("goals", JSON.stringify(updated));
            
            // Force re-render
            setGoals([...updated]);
            
            Alert.alert("Sucesso", "Meta excluída com sucesso.");
          } catch (err) {
            console.error("deleteGoal error", err);
            Alert.alert("Erro", "Não foi possível excluir a meta.");
          }
        },
      },
    ]);
  };

  const renderGoal = ({ item }) => {
    const progress = Math.min(
      100,
      Math.round((item.current / item.target) * 100)
    );
    return (
      <View style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.goalTitle}>{item.title}</Text>
            <Text style={styles.goalSubtitle}>{item.description}</Text>
          </View>
          <View
            style={[
              styles.badge,
              item.status === "active"
                ? styles.badgeActive
                : styles.badgeCompleted,
            ]}
          >
            <Text style={styles.badgeText}>
              {item.status === "active" ? "Ativa" : "Concluída"}
            </Text>
          </View>
        </View>

        <View style={styles.progressRow}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{progress}%</Text>
        </View>

        <View style={styles.valuesRow}>
          <Text style={styles.valueText}>
            R$ {Number(item.current).toLocaleString("pt-BR")}
          </Text>
          <Text style={styles.valueText}>
            R$ {Number(item.target).toLocaleString("pt-BR")}
          </Text>
        </View>

        <View style={styles.metaInfoRow}>
          <Text style={styles.small}>{item.dueDate}</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate("NewGoal", { goal: item })}
            >
              <Text style={styles.editText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item.id)}
            >
              <Text style={styles.deleteText}>Excluir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Metas Financeiras</Text>
        <Text style={styles.subtitle}>
          Defina e acompanhe seus objetivos financeiros
        </Text>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => navigation.navigate("NewGoal")}
        >
          <Text style={styles.createBtnText}>Criar Meta</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Metas Ativas</Text>
          <Text style={styles.statValue}>{totals.active}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statTitle}>Concluídas</Text>
          <Text style={styles.statValue}>{totals.completed}</Text>
        </View>
      </View>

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
          style={[
            styles.filterBtn,
            filter === "active" && styles.filterActive,
          ]}
          onPress={() => setFilter("active")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "active" && styles.filterTextActive,
            ]}
          >
            Ativos
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterBtn,
            filter === "completed" && styles.filterActive,
          ]}
          onPress={() => setFilter("completed")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "completed" && styles.filterTextActive,
            ]}
          >
            Feitos
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredGoals}
        keyExtractor={(item) => item.id}
        renderItem={renderGoal}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhuma meta encontrada.</Text>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f7f7" },
  header: { padding: 16, paddingTop: 22 },
  title: { fontSize: 20, fontWeight: "700", color: "#2e7d32" },
  subtitle: { color: "#666", marginTop: 6, marginBottom: 12 },
  createBtn: {
    backgroundColor: "#2e7d32",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  createBtnText: { color: "#fff", fontWeight: "600" },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 12,
  },
  statCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    width: "48%",
    borderWidth: 1,
    borderColor: "#eee",
  },
  statTitle: { color: "#666", fontSize: 12 },
  statValue: { fontSize: 18, fontWeight: "700", marginTop: 6 },
  filters: { flexDirection: "row", padding: 16, gap: 8 },
  filterBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e6e6e6",
    marginRight: 8,
  },
  filterActive: { backgroundColor: "#2e7d32" },
  filterText: { color: "#333" },
  filterTextActive: { color: "#fff", fontWeight: "700" },

  goalCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eee",
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  goalTitle: { fontSize: 16, fontWeight: "700" },
  goalSubtitle: { color: "#666", fontSize: 13 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeActive: { backgroundColor: "#e6f4ea" },
  badgeCompleted: { backgroundColor: "#e9f7ef" },
  badgeText: { color: "#2e7d32", fontWeight: "700", fontSize: 12 },

  progressRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: "#eee",
    borderRadius: 6,
    overflow: "hidden",
    marginRight: 10,
  },
  progressFill: { height: "100%", backgroundColor: "#2e7d32" },
  progressText: { width: 40, textAlign: "right", color: "#666", fontSize: 12 },

  valuesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  valueText: { color: "#666", fontSize: 13 },

  metaInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  small: { color: "#999", fontSize: 12 },
  actionsRow: { flexDirection: "row" },
  editBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cfcfcf",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  editText: { color: "#2e7d32", fontWeight: "600", fontSize: 12 },
  deleteBtn: {
    backgroundColor: "#ffeded",
    borderWidth: 1,
    borderColor: "#f1c1c1",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  deleteText: { color: "#c62828", fontWeight: "700", fontSize: 12 },

  empty: { padding: 20, textAlign: "center", color: "#666" },
});