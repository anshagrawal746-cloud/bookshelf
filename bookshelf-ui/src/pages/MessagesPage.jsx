import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { messageService } from '../api/services';
import { getErrorMessage } from '../api/axios';

import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/formatters';

import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import styles from './MessagesPage.module.css';

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedUserId = searchParams.get('userId');

  const [inbox, setInbox] = useState([]);
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [convLoading, setConvLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messageService
      .getInbox({ page: 0, size: 50 })
      .then((data) => setInbox(data.content || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedUserId) {
      setConversation([]);
      return;
    }

    setConvLoading(true);
    messageService
      .getConversation(selectedUserId, { page: 0, size: 100 })
      .then((data) => {
        const msgs = data.content || [];
        setConversation(msgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)));
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setConvLoading(false));
  }, [selectedUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  const contacts = inbox.reduce((acc, msg) => {
    const otherId = msg.senderId === user?.id ? msg.receiverId : msg.senderId;
    const otherName = msg.senderId === user?.id ? msg.receiverName : msg.senderName;
    if (!acc.find((c) => c.id === otherId)) {
      acc.push({ id: otherId, name: otherName, lastMessage: msg.content, date: msg.createdAt });
    }
    return acc;
  }, []);

  const selectedContact = contacts.find((c) => String(c.id) === selectedUserId);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUserId) return;

    setSending(true);
    try {
      const sent = await messageService.send({
        receiverId: Number(selectedUserId),
        content: newMessage.trim(),
      });
      setConversation((prev) => [...prev, sent]);
      setNewMessage('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`page container ${styles.page}`}>
      <h1 className="pageTitle">Messages</h1>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          {loading && <LoadingSpinner />}
          {error && <ErrorMessage message={error} />}
          {!loading && contacts.length === 0 && (
            <p className={styles.emptyContacts}>No conversations yet</p>
          )}
          <ul className={styles.contactList}>
            {contacts.map((contact) => (
              <li key={contact.id}>
                <button
                  type="button"
                  className={`${styles.contact} ${String(contact.id) === selectedUserId ? styles.active : ''}`}
                  onClick={() => setSearchParams({ userId: contact.id })}
                >
                  <div className={styles.contactAvatar}>{contact.name?.charAt(0)?.toUpperCase()}</div>
                  <div className={styles.contactInfo}>
                    <span className={styles.contactName}>{contact.name}</span>
                    <span className={styles.contactPreview}>{contact.lastMessage}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main className={styles.chat}>
          {!selectedUserId ? (
            <div className={styles.noChat}>
              <p>Select a conversation to start messaging</p>
            </div>
          ) : (
            <>
              <div className={styles.chatHeader}>
                <h2>{selectedContact?.name || `User #${selectedUserId}`}</h2>
              </div>

              <div className={styles.messages}>
                {convLoading && <LoadingSpinner fullPage />}
                {!convLoading && conversation.map((msg) => (
                  <div
                    key={msg.id}
                    className={`${styles.message} ${msg.senderId === user?.id ? styles.sent : styles.received}`}
                  >
                    <p>{msg.content}</p>
                    <time>{formatDateTime(msg.createdAt)}</time>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSend} className={styles.compose}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  disabled={sending}
                />
                <Button type="submit" disabled={sending || !newMessage.trim()}>Send</Button>
              </form>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
