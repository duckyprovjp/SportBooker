import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { io } from 'socket.io-client';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { api, getServerBaseUrl } from '../api';

export default function ChatScreen({ route, navigation }) {
  const { userId, userName } = route.params;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const flatListRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    loadMessages();

    // Connect socket
    const socket = io(getServerBaseUrl());
    socketRef.current = socket;

    socket.emit('join', api.user._id);

    socket.on('newMessage', (data) => {
      setMessages(prev => [...prev, {
        _id: Date.now().toString(),
        content: data.content,
        sender_id: data.sender?._id || userId,
        createdAt: data.createdAt,
      }]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const loadMessages = async () => {
    try {
      const data = await api.get(`/messages/conversation/${userId}`);
      setMessages(data);
    } catch (err) {
      console.log(err.message);
    }
  };

  const sendMessage = async () => {
    const content = input.trim();
    if (!content) return;
    setInput('');

    try {
      await api.post('/messages', { receiver_id: userId, content });

      // Add to local state
      setMessages(prev => [...prev, {
        _id: Date.now().toString(),
        content,
        sender_id: { _id: api.user._id },
        createdAt: new Date(),
      }]);

      // Emit via socket
      socketRef.current?.emit('sendMessage', {
        receiver_id: userId,
        content,
        sender: { _id: api.user._id, full_name: api.user.full_name },
      });
    } catch (err) {
      console.log(err.message);
    }
  };

  const isSent = (msg) => {
    const senderId = msg.sender_id?._id || msg.sender_id;
    return senderId === api.user._id;
  };

  const renderMessage = ({ item }) => (
    <View style={[styles.messageBubble, isSent(item) ? styles.sent : styles.received]}>
      <Text style={[styles.messageText, isSent(item) && { color: Colors.white }]}>
        {item.content}
      </Text>
      <Text style={[styles.messageTime, isSent(item) && { color: 'rgba(255,255,255,0.6)' }]}>
        {new Date(item.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{userName || 'Chat'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, i) => item._id || i.toString()}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Input */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.inputField}
            value={input}
            onChangeText={setInput}
            placeholder="Nhập tin nhắn..."
            placeholderTextColor={Colors.textMuted}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
          />
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Text style={{ fontSize: 18 }}>📤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingTop: 50, paddingBottom: 16,
    backgroundColor: 'rgba(10,10,26,0.85)', borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard,
    alignItems: 'center', justifyContent: 'center',
  },
  backText: { fontSize: 20, color: Colors.text },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text },
  messageList: { padding: 16, paddingBottom: 8 },
  messageBubble: {
    maxWidth: '80%', padding: 12, paddingHorizontal: 16,
    borderRadius: 18, marginBottom: 8,
  },
  sent: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  received: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.bgInput,
    borderBottomLeftRadius: 4,
  },
  messageText: { fontSize: FontSize.base, lineHeight: 20, color: Colors.text },
  messageTime: { fontSize: 10, color: Colors.textMuted, marginTop: 4 },
  inputBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 12, paddingHorizontal: 16,
    borderTopWidth: 1, borderTopColor: Colors.border,
    backgroundColor: Colors.bg,
  },
  inputField: {
    flex: 1, paddingHorizontal: 16, paddingVertical: 12,
    borderRadius: 24, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.bgInput, color: Colors.text, fontSize: FontSize.base,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
});
