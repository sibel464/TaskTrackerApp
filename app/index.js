import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

export default function App() {
  // --- STATE MANAGEMENT ---
  // Form input states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Okul'); // Default: Okul
  const [priority, setPriority] = useState('Düşük'); // Default: Düşük

  // Task list state
  const [tasks, setTasks] = useState([]);
  
  // Filter state
  const [filter, setFilter] = useState('Tümü'); // Tümü, Aktif, Tamamlanan

  // --- LOGIC ---
  const addTask = () => {
    if (title.trim() === '' || description.trim() === '') {
      Alert.alert('Hata', 'Lütfen görev başlığı ve açıklamasını doldurun!');
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      title,
      description,
      category,
      priority,
      completed: false,
    };

    setTasks([...tasks, newTask]);
    
    // Clear inputs
    setTitle('');
    setDescription('');
    setCategory('Okul');
    setPriority('Düşük');
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const toggleComplete = (id) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // --- FILTERING & STATS ---
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'Aktif') return !task.completed;
    if (filter === 'Tamamlanan') return task.completed;
    return true;
  });

  const stats = {
    total: tasks.length,
    active: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  // --- UI COMPONENTS ---
  const renderTaskItem = ({ item }) => {
    const priorityColor = 
      item.priority === 'Yüksek' ? '#F44336' : 
      item.priority === 'Orta' ? '#FFC107' : '#4CAF50';

    return (
      <View style={styles.card}>
        <View style={[styles.priorityIndicator, { backgroundColor: priorityColor }]} />
        <View style={styles.cardContent}>
          <Text style={[styles.taskTitle, item.completed && styles.completedText]}>
            {item.title}
          </Text>
          <Text style={styles.taskDesc}>{item.description}</Text>
          <View style={styles.cardFooter}>
            <Text style={styles.categoryBadge}>{item.category}</Text>
            <Text style={[styles.priorityText, { color: priorityColor }]}>{item.priority}</Text>
          </View>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.completeBtn]} 
            onPress={() => toggleComplete(item.id)}
          >
            <Text style={[styles.actionButtonText, { color: '#1976D2' }]}>
              {item.completed ? 'Geri Al' : 'Tamamla'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteBtn]} 
            onPress={() => deleteTask(item.id)}
          >
            <Text style={[styles.actionButtonText, { color: '#D32F2F' }]}>Sil</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER & STATS */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ders Görev Takibi</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Toplam</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.active}</Text>
            <Text style={styles.statLabel}>Aktif</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Bitti</Text>
          </View>
        </View>
      </View>

      {/* INPUT FORM */}
      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Görev Başlığı..."
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Görev Açıklaması..."
          multiline
          value={description}
          onChangeText={setDescription}
        />
        
        <View style={styles.selectorsRow}>
          <View style={styles.selectorGroup}>
            <Text style={styles.selectorLabel}>Kategori:</Text>
            <View style={styles.pickerRow}>
              {['Okul', 'İş', 'Kişisel'].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.miniBtn, category === cat && styles.miniBtnActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.miniBtnText, category === cat && styles.miniBtnTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.selectorsRow}>
          <View style={styles.selectorGroup}>
            <Text style={styles.selectorLabel}>Öncelik:</Text>
            <View style={styles.pickerRow}>
              {['Düşük', 'Orta', 'Yüksek'].map((prio) => (
                <TouchableOpacity
                  key={prio}
                  style={[styles.miniBtn, priority === prio && styles.miniBtnActive]}
                  onPress={() => setPriority(prio)}
                >
                  <Text style={[styles.miniBtnText, priority === prio && styles.miniBtnTextActive]}>{prio}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={addTask}>
          <Text style={styles.addBtnText}>Görev Ekle</Text>
        </TouchableOpacity>
      </View>

      {/* FILTER TABS */}
      <View style={styles.filterContainer}>
        {['Tümü', 'Aktif', 'Tamamlanan'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.activeTab]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterTabText, filter === f && styles.activeTabText]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* TASK LIST */}
      <FlatList
        data={filteredTasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Henüz görev bulunmuyor.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2D3436',
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6C5CE7',
  },
  statLabel: {
    fontSize: 12,
    color: '#636E72',
    marginTop: 2,
  },
  formContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textArea: {
    height: 60,
    textAlignVertical: 'top',
  },
  selectorsRow: {
    marginBottom: 10,
  },
  selectorGroup: {
    flexDirection: 'column',
  },
  selectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 5,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  miniBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#E9ECEF',
  },
  miniBtnActive: {
    backgroundColor: '#6C5CE7',
  },
  miniBtnText: {
    fontSize: 12,
    color: '#495057',
  },
  miniBtnTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  addBtn: {
    backgroundColor: '#6C5CE7',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginVertical: 15,
    justifyContent: 'space-between',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#6C5CE7',
  },
  filterTabText: {
    fontSize: 14,
    color: '#636E72',
  },
  activeTabText: {
    color: '#6C5CE7',
    fontWeight: 'bold',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  priorityIndicator: {
    width: 6,
  },
  cardContent: {
    flex: 1,
    padding: 12,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#B2BEC3',
  },
  taskDesc: {
    fontSize: 14,
    color: '#636E72',
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    marginTop: 10,
    alignItems: 'center',
    gap: 10,
  },
  categoryBadge: {
    fontSize: 11,
    backgroundColor: '#F1F2F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    color: '#2D3436',
  },
  priorityText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardActions: {
    padding: 10,
    justifyContent: 'center',
    gap: 8,
    borderLeftWidth: 1,
    borderLeftColor: '#F1F2F6',
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    minWidth: 70,
    alignItems: 'center',
  },
  completeBtn: {
    backgroundColor: '#E3F2FD',
  },
  deleteBtn: {
    backgroundColor: '#FFEBEE',
  },
  actionButtonText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#B2BEC3',
    fontSize: 16,
  },
});
