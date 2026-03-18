import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { api } from '../api';

export default function ConversationListScreen({ navigation }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadConversations = async () => {
    try {
      const data = await api.get('/messages/conversations');
      setConversations(data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadConversations();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerLogo}>💬 Tin nhắn</Text>
        <View />
      </View>

      {conversations.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>💬</Text>
          <Text style={styles.emptyText}>Chưa có cuộc trò chuyện nào</Text>
          <Text style={styles.emptyHint}>Nhắn tin từ mục Ghép kèo để bắt đầu</Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.user._id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.chatItem}
              onPress={() => navigation.navigate('ChatWindow', {
                userId: item.user._id,
                userName: item.user.full_name,
              })}
            >
              <View style={styles.chatAvatar}>
                <Text style={styles.chatAvatarText}>
                  {item.user.full_name?.charAt(0) || '?'}
                </Text>
              </View>
              <View style={styles.chatInfo}>
                <Text style={styles.chatName}>{item.user.full_name}</Text>
                <Text style={styles.chatLastMsg} numberOfLines={1}>
                  {item.lastMessage?.content || '...'}
                </Text>
              </View>
              <View style={styles.chatMeta}>
                {item.lastMessage && (
                  <Text style={styles.chatTime}>
                    {new Date(item.lastMessage.createdAt).toLocaleTimeString('vi-VN', {
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </Text>
                )}
                {item.unreadCount > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{item.unreadCount}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingHorizontal: Spacing.xl, paddingBottom: 100 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingTop: 50, paddingBottom: 16,
    backgroundColor: 'rgba(10,10,26,0.85)', borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerLogo: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.primaryLight },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.base, marginBottom: 8 },
  emptyHint: { color: Colors.textMuted, fontSize: 12, textAlign: 'center' },
  chatItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  chatAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  chatAvatarText: { fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white },
  chatInfo: { flex: 1 },
  chatName: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text, marginBottom: 3 },
  chatLastMsg: { fontSize: FontSize.md, color: Colors.textSec },
  chatMeta: { alignItems: 'flex-end' },
  chatTime: { fontSize: 11, color: Colors.textMuted, marginBottom: 4 },
  unreadBadge: {
    backgroundColor: Colors.primary, width: 20, height: 20, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  unreadText: { fontSize: 11, fontWeight: FontWeight.bold, color: Colors.white },
});
