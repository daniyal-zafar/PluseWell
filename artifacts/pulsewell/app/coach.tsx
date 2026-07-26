/**
 * PulseWell Health Coach — full-featured AI chat screen.
 *
 * Architecture:
 * - Inverted FlatList for chat messages (newest at bottom of visual stack)
 * - KeyboardAvoidingView from react-native-keyboard-controller
 * - Categories / FAQs loaded from /api/coach/content (React Query)
 * - Messages sent via /api/coach/chat mutation (grounded Groq call, server-side)
 * - Persistent medical disclaimer always visible
 * - Urgent-symptom escalation handled both client- and server-side
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { usePulseWell } from '@/context/PulseWellContext';
import { useGetCoachContent, useSendCoachMessage } from '@workspace/api-client-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type Role = 'user' | 'assistant' | 'system';

interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  escalated?: boolean;
  timestamp: Date;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm your PulseWell Health Coach. I can help you understand your blood pressure readings, build healthier habits, and prepare for doctor visits. What would you like to know today?",
  timestamp: new Date(),
};

// Client-side urgent keyword check — server also checks, this is a fast pre-flight
const URGENT_RX =
  /\b(chest pain|can'?t breathe|difficulty breathing|severe shortness of breath|confusion|fainting|worst headache|slurred speech|trouble speaking|call ambulance)\b/i;

// ─── Category chip ─────────────────────────────────────────────────────────────

interface Category {
  id: string;
  title: string;
  icon: string;
}

function CategoryChip({
  cat,
  selected,
  onPress,
}: {
  cat: Category;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={cat.title}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.teal : colors.muted,
          borderColor: selected ? colors.teal : colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Feather name={cat.icon as 'activity'} size={14} color={selected ? '#fff' : colors.navy} />
      <Text style={[styles.chipText, { color: selected ? '#fff' : colors.navy }]}>{cat.title}</Text>
    </Pressable>
  );
}

// ─── FAQ card ─────────────────────────────────────────────────────────────────

function FaqCard({
  question,
  onPress,
}: {
  question: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.faqCard,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <Text style={[styles.faqText, { color: colors.navy }]} numberOfLines={3}>
        {question}
      </Text>
      <Feather name="arrow-right" size={14} color={colors.teal} style={styles.faqArrow} />
    </Pressable>
  );
}

// ─── Message bubble ────────────────────────────────────────────────────────────

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const colors = useColors();
  const isUser = msg.role === 'user';
  const isEscalated = msg.escalated;

  return (
    <View
      style={[
        styles.bubbleRow,
        isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant,
      ]}
    >
      {!isUser && (
        <Image
          source={require('@/assets/images/brand/chatbot-logo.png')}
          style={styles.avatarSmall}
          accessibilityLabel="Health Coach"
        />
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.bubbleUser, { backgroundColor: colors.navy }]
            : isEscalated
            ? [styles.bubbleAssistant, { backgroundColor: '#FFF0F0', borderColor: colors.crisis, borderWidth: 1 }]
            : [styles.bubbleAssistant, { backgroundColor: colors.muted }],
        ]}
      >
        {isEscalated && (
          <View style={styles.escalatedHeader}>
            <Feather name="alert-triangle" size={14} color={colors.crisis} />
            <Text style={[styles.escalatedLabel, { color: colors.crisis }]}>Urgent — seek care now</Text>
          </View>
        )}
        <Text
          style={[
            styles.bubbleText,
            { color: isUser ? '#fff' : isEscalated ? colors.crisis : colors.ink },
          ]}
        >
          {msg.content}
        </Text>
        <Text style={[styles.bubbleTime, { color: isUser ? '#C9D8E8' : colors.softInk }]}>
          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  const colors = useColors();
  const [dot, setDot] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setDot((d) => (d + 1) % 3), 450);
    return () => clearInterval(id);
  }, []);
  const dots = ['●○○', '○●○', '○○●'][dot];
  return (
    <View style={styles.bubbleRow}>
      <Image
        source={require('@/assets/images/brand/chatbot-logo.png')}
        style={styles.avatarSmall}
      />
      <View style={[styles.bubble, styles.bubbleAssistant, { backgroundColor: colors.muted }]}>
        <Text style={[styles.typingDots, { color: colors.teal }]}>{dots}</Text>
      </View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function CoachScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { entries, medications } = usePulseWell();

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);

  const hasChat = messages.length > 1;

  // Coach content (categories, FAQs, hashtags)
  const { data: coachContent, isLoading: contentLoading } = useGetCoachContent();
  const sendMutation = useSendCoachMessage();

  const categories = coachContent?.categories ?? [];
  const allFaqs = coachContent?.faqs ?? [];
  const hashtags = coachContent?.hashtags ?? [];
  const disclaimer = coachContent?.disclaimer ?? '';

  const visibleFaqs = selectedCategory
    ? allFaqs.filter((f) => f.categoryId === selectedCategory).slice(0, 6)
    : allFaqs.slice(0, 6);

  const makeId = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isTyping) return;

      const userMsg: ChatMessage = {
        id: makeId(),
        role: 'user',
        content: trimmed,
        timestamp: new Date(),
      };

      setMessages((prev) => [userMsg, ...prev]);
      setInput('');
      setIsTyping(true);

      // Client-side urgent pre-check
      if (URGENT_RX.test(trimmed)) {
        const escalatedMsg: ChatMessage = {
          id: makeId(),
          role: 'assistant',
          content:
            'Please seek emergency help immediately. Call your local emergency services if you have chest pain, severe trouble breathing, confusion, fainting, sudden weakness or numbness, or slurred speech. Do not wait for an AI response.',
          escalated: true,
          timestamp: new Date(),
        };
        setMessages((prev) => [escalatedMsg, ...prev]);
        setIsTyping(false);
        return;
      }

      try {
        const result = await sendMutation.mutateAsync({
          data: {
            message: trimmed,
            localContext: {
              readings: entries.slice(0, 20) as unknown[],
              medications: medications.slice(0, 10) as unknown[],
            },
          },
        });

        const assistantMsg: ChatMessage = {
          id: makeId(),
          role: 'assistant',
          content: result.reply ?? 'I was unable to respond. Please try again.',
          escalated: result.escalated,
          timestamp: new Date(),
        };
        setMessages((prev) => [assistantMsg, ...prev]);
      } catch {
        const errMsg: ChatMessage = {
          id: makeId(),
          role: 'assistant',
          content:
            'The Health Coach is temporarily unavailable. Please try again in a moment. For urgent health concerns, contact your clinician directly.',
          timestamp: new Date(),
        };
        setMessages((prev) => [errMsg, ...prev]);
      } finally {
        setIsTyping(false);
      }
    },
    [isTyping, entries, medications, sendMutation],
  );

  const onFaqPress = useCallback(
    (question: string) => {
      void sendMessage(question);
    },
    [sendMessage],
  );

  const onSend = useCallback(() => void sendMessage(input), [sendMessage, input]);

  // ── Render ──────────────────────────────────────────────────────────────────

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === 'web' ? 34 : 0);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.headerBtn}
        >
          <Feather name="arrow-left" size={22} color={colors.navy} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Image
            source={require('@/assets/images/brand/chatbot-logo.png')}
            style={styles.headerAvatar}
            accessibilityLabel="PulseWell Health Coach"
          />
          <View>
            <Text style={[styles.headerTitle, { color: colors.navy }]}>Health Coach</Text>
            <View style={styles.onlineRow}>
              <View style={[styles.onlineDot, { backgroundColor: colors.normal }]} />
              <Text style={[styles.onlineText, { color: colors.softInk }]}>AI-powered · Educational only</Text>
            </View>
          </View>
        </View>
        <View style={styles.headerBtn} />
      </View>

      {/* ── Disclaimer strip ── */}
      <View style={[styles.disclaimerStrip, { backgroundColor: colors.softTeal }]}>
        <Feather name="shield" size={13} color={colors.teal} />
        <Text style={[styles.disclaimerText, { color: colors.navy }]} numberOfLines={2}>
          {disclaimer || 'Educational only — not a substitute for professional medical care.'}
        </Text>
      </View>

      {/* ── Chat / empty state ── */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {!hasChat ? (
          /* ── Empty state: hero + categories + FAQs ── */
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.emptyContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Hero */}
            <View style={styles.heroSection}>
              <Image
                source={require('@/assets/images/brand/chatbot-logo.png')}
                style={styles.heroAvatar}
                accessibilityLabel="PulseWell Health Coach"
              />
              <Text style={[styles.heroTitle, { color: colors.navy }]}>
                Ask me anything about{'\n'}your heart health
              </Text>
              <Text style={[styles.heroSub, { color: colors.softInk }]}>
                Grounded in your PulseWell data · Evidence-based guidance
              </Text>
            </View>

            {/* Categories */}
            {contentLoading ? (
              <ActivityIndicator color={colors.teal} style={styles.loader} />
            ) : (
              <>
                <Text style={[styles.sectionLabel, { color: colors.navy }]}>Browse by topic</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsRow}
                  keyboardShouldPersistTaps="handled"
                >
                  <CategoryChip
                    cat={{ id: '', title: 'All', icon: 'grid' }}
                    selected={selectedCategory === null}
                    onPress={() => setSelectedCategory(null)}
                  />
                  {categories.map((cat) => (
                    <CategoryChip
                      key={cat.id}
                      cat={cat}
                      selected={selectedCategory === cat.id}
                      onPress={() =>
                        setSelectedCategory((prev) => (prev === cat.id ? null : cat.id))
                      }
                    />
                  ))}
                </ScrollView>

                {/* FAQ suggestions */}
                <Text style={[styles.sectionLabel, { color: colors.navy }]}>
                  Suggested questions
                </Text>
                <View style={styles.faqGrid}>
                  {visibleFaqs.map((faq) => (
                    <FaqCard
                      key={faq.id}
                      question={faq.question}
                      onPress={() => onFaqPress(faq.question)}
                    />
                  ))}
                </View>

                {/* Hashtags */}
                <Text style={[styles.sectionLabel, { color: colors.navy }]}>Topics</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.hashtagRow}
                  keyboardShouldPersistTaps="handled"
                >
                  {hashtags.map((tag) => (
                    <Pressable
                      key={tag}
                      onPress={() => void sendMessage(`Tell me about ${tag.replace('#', '')}`)}
                      style={({ pressed }) => [
                        styles.hashtag,
                        { backgroundColor: colors.paleBlue, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                      ]}
                    >
                      <Text style={[styles.hashtagText, { color: colors.navy }]}>{tag}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            )}
          </ScrollView>
        ) : (
          /* ── Chat messages (inverted FlatList) ── */
          <FlatList
            ref={listRef}
            data={isTyping ? [{ id: '__typing__', role: 'system' as Role, content: '', timestamp: new Date() }, ...messages] : messages}
            keyExtractor={(item) => item.id}
            inverted
            contentContainerStyle={[styles.chatContent, { paddingBottom: 12 }]}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) =>
              item.id === '__typing__' ? (
                <TypingIndicator />
              ) : (
                <MessageBubble msg={item} />
              )
            }
          />
        )}

        {/* ── Input bar ── */}
        <View
          style={[
            styles.inputBar,
            {
              backgroundColor: colors.background,
              borderTopColor: colors.border,
              paddingBottom: bottomPad + 8,
            },
          ]}
        >
          <TextInput
            ref={inputRef}
            value={input}
            onChangeText={setInput}
            placeholder="Ask your Health Coach…"
            placeholderTextColor={colors.softInk}
            style={[styles.inputField, { color: colors.navy, backgroundColor: colors.muted, borderColor: colors.border }]}
            onSubmitEditing={onSend}
            returnKeyType="send"
            multiline
            maxLength={1000}
            accessibilityLabel="Message input"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            onPress={onSend}
            disabled={!input.trim() || isTyping}
            style={({ pressed }) => [
              styles.sendBtn,
              {
                backgroundColor:
                  input.trim() && !isTyping ? colors.teal : colors.muted,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            {isTyping ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Feather name="send" size={18} color={input.trim() ? '#fff' : colors.softInk} />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const AVATAR_SMALL = 32;
const HERO_AVATAR = 96;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  headerTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  onlineDot: { width: 7, height: 7, borderRadius: 4 },
  onlineText: { fontSize: 11, fontWeight: '500' },

  // Disclaimer
  disclaimerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  disclaimerText: { flex: 1, fontSize: 11, lineHeight: 15, fontWeight: '600' },

  // Empty state
  emptyContent: { paddingHorizontal: 18, paddingBottom: 24 },
  heroSection: { alignItems: 'center', paddingTop: 24, paddingBottom: 28 },
  heroAvatar: {
    width: HERO_AVATAR,
    height: HERO_AVATAR,
    borderRadius: HERO_AVATAR / 2,
    marginBottom: 18,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
    textAlign: 'center',
    lineHeight: 30,
  },
  heroSub: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 7,
    paddingHorizontal: 12,
  },
  loader: { marginTop: 24 },

  sectionLabel: { fontSize: 14, fontWeight: '700', marginTop: 22, marginBottom: 10 },

  // Category chips
  chipsRow: { gap: 8, paddingBottom: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },

  // FAQs
  faqGrid: { gap: 10 },
  faqCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  faqText: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '500' },
  faqArrow: { flexShrink: 0 },

  // Hashtags
  hashtagRow: { gap: 8, paddingBottom: 8 },
  hashtag: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  hashtagText: { fontSize: 13, fontWeight: '600' },

  // Chat messages
  chatContent: { paddingHorizontal: 14, paddingTop: 12 },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 12, gap: 8 },
  bubbleRowUser: { justifyContent: 'flex-end' },
  bubbleRowAssistant: { justifyContent: 'flex-start' },
  avatarSmall: {
    width: AVATAR_SMALL,
    height: AVATAR_SMALL,
    borderRadius: AVATAR_SMALL / 2,
    flexShrink: 0,
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleUser: { borderBottomRightRadius: 4 },
  bubbleAssistant: { borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  bubbleTime: { fontSize: 10, marginTop: 5 },
  escalatedHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  escalatedLabel: { fontSize: 12, fontWeight: '700' },

  // Typing indicator
  typingDots: { fontSize: 20, letterSpacing: 3, fontWeight: '700' },

  // Input bar
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inputField: {
    flex: 1,
    minHeight: 44,
    maxHeight: 110,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 15,
    lineHeight: 21,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
