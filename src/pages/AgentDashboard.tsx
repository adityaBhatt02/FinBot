import React, { useState, useEffect } from 'react';
import {
  MessageCircle,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  Wifi,
  WifiOff,
  Bell,
  BellOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Escalation {
  id: number;
  user_id: number;
  message: string;
  status: 'pending' | 'active' | 'resolved';
  created_at: string;
  user_name?: string;
  user_email?: string;
}

interface AgentStatus {
  isOnline: boolean;
  notificationsEnabled: boolean;
}

const AgentDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [escalations, setEscalations] = useState<Escalation[]>([]);
  const [agentStatus, setAgentStatus] = useState<AgentStatus>({
    isOnline: false,
    notificationsEnabled: true
  });
  const [websocket, setWebsocket] = useState<WebSocket | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEscalation, setSelectedEscalation] = useState<Escalation | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{
    id: string;
    message: string;
    sender_type: 'user' | 'agent';
    timestamp: string;
  }>>([]);
  const [escalationWebSocket, setEscalationWebSocket] = useState<WebSocket | null>(null);

  // Initialize agent status and fetch escalations
  useEffect(() => {
    if (user) {
      fetchAgentStatus();
      fetchMyEscalations();
      connectToWebSocket();
    }

    return () => {
      if (websocket) {
        websocket.close();
      }
      if (escalationWebSocket) {
        escalationWebSocket.close();
      }
    };
  }, [user]);

  // Refresh user data once when component mounts
  useEffect(() => {
    if (user) {
      refreshUser(); // Refresh user data to get current status
    }
  }, []); // Empty dependency array - only run once

  const connectToWebSocket = () => {
    if (!user) return;

    const wsUrl = `ws://localhost:8001/ws/agent/${user.id}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('Agent connected to WebSocket');
      // Send agent status update
      ws.send(JSON.stringify({
        type: 'status_update',
        agent_id: user.id,
        status: agentStatus.isOnline ? 'online' : 'offline'
      }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'new_escalation') {
        // New escalation assigned to this agent
        addNotification(`New escalation #${data.escalation_id} assigned to you!`);
        fetchMyEscalations(); // Refresh the list
      } else if (data.type === 'chat_message') {
        // New chat message from user
        if (selectedEscalation && data.escalation_id === selectedEscalation.id) {
          setChatMessages(prev => [...prev, {
            id: Date.now().toString(),
            message: data.message,
            sender_type: 'user',
            timestamp: new Date().toISOString()
          }]);
        }
      }
    };

    ws.onclose = () => {
      console.log('Agent WebSocket disconnected');
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    setWebsocket(ws);
  };

  const fetchAgentStatus = async () => {
    try {
      const response = await fetch(`http://localhost:8000/agents/status/${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setAgentStatus(prev => ({
          ...prev,
          isOnline: data.status === 'online'
        }));
      }
    } catch (error) {
      console.error('Error fetching agent status:', error);
    }
  };

  const fetchMyEscalations = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/agents/escalations/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setEscalations(data.escalations || []);
      }
    } catch (error) {
      console.error('Error fetching escalations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const 
  
  updateAgentStatus = async (newStatus: boolean) => {
    if (!user || !websocket) return;

    try {
      const response = await fetch(`http://localhost:8000/agents/status/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus ? 'online' : 'offline' })
      });

      if (response.ok) {
        setAgentStatus(prev => ({ ...prev, isOnline: newStatus }));

        // Update WebSocket server
        websocket.send(JSON.stringify({
          type: 'status_update',
          agent_id: user.id,
          status: newStatus ? 'online' : 'offline'
        }));

        addNotification(`Status updated to ${newStatus ? 'online' : 'offline'}`);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      addNotification('Failed to update status', 'error');
    }
  };

  const toggleNotifications = () => {
    setAgentStatus(prev => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
    addNotification(
      `Notifications ${!agentStatus.notificationsEnabled ? 'enabled' : 'disabled'}`
    );
  };

  const addNotification = (message: string, type: 'success' | 'error' = 'success') => {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
      type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  };

  const selectEscalation = async (escalation: Escalation) => {
    setSelectedEscalation(escalation);

    // Connect to escalation chat room
    connectToEscalationChat(escalation.id);

    // Fetch chat history for this escalation
    try {
      const response = await fetch(`http://localhost:8000/escalation/chat/${escalation.id}`);
      if (response.ok) {
        const data = await response.json();
        setChatMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Error fetching chat history:', error);
    }
  };

  const connectToEscalationChat = (escalationId: number) => {
    // Close previous escalation WebSocket if exists
    if (escalationWebSocket) {
      escalationWebSocket.close();
    }

    const roomId = `escalation_${escalationId}`;
    const wsUrl = `ws://localhost:8001/ws/escalation/${roomId}?user_type=agent&user_id=${user?.id}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('Agent connected to escalation chat room:', roomId);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'chat_message' && data.sender_type === 'user') {
        // New message from user
        setChatMessages(prev => [...prev, {
          id: Date.now().toString(),
          message: data.message,
          sender_type: 'user',
          timestamp: data.timestamp || new Date().toISOString()
        }]);
      }
    };

    ws.onclose = () => {
      console.log('Agent disconnected from escalation chat room:', roomId);
    };

    ws.onerror = (error) => {
      console.error('Escalation chat WebSocket error:', error);
    };

    setEscalationWebSocket(ws);
  };

  const sendChatMessage = async () => {
    if (!chatMessage.trim() || !selectedEscalation || !escalationWebSocket) return;

    const messageData = {
      type: 'chat_message',
      escalation_id: selectedEscalation.id,
      message: chatMessage.trim(),
      sender_type: 'agent',
      agent_id: user?.id
    };

    // Send via escalation WebSocket
    escalationWebSocket.send(JSON.stringify(messageData));

    // Add to local chat
    setChatMessages(prev => [...prev, {
      id: Date.now().toString(),
      message: chatMessage.trim(),
      sender_type: 'agent',
      timestamp: new Date().toISOString()
    }]);

    setChatMessage('');
  };

  const resolveEscalation = async (escalationId: number) => {
    try {
      const response = await fetch(`http://localhost:8000/escalation/resolve/${escalationId}`, {
        method: 'POST'
      });

      if (response.ok) {
        addNotification(`Escalation #${escalationId} resolved successfully`);
        fetchMyEscalations(); // Refresh the list
        if (selectedEscalation?.id === escalationId) {
          setSelectedEscalation(null);
          setChatMessages([]);
        }
      }
    } catch (error) {
      console.error('Error resolving escalation:', error);
      addNotification('Failed to resolve escalation', 'error');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900">Access Denied</h2>
          <p className="text-gray-600">Only human agents can access this dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Agent Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome back, {user.name}</p>
              </div>
            </div>

            {/* Status Controls */}
            <div className="flex items-center space-x-4">
              {/* Online/Offline Toggle */}
              <button
                onClick={() => updateAgentStatus(!agentStatus.isOnline)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                  agentStatus.isOnline
                    ? 'bg-green-100 border-green-300 text-green-800 hover:bg-green-200'
                    : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-200'
                }`}
              >
                {agentStatus.isOnline ? (
                  <Wifi className="w-4 h-4" />
                ) : (
                  <WifiOff className="w-4 h-4" />
                )}
                <span>{agentStatus.isOnline ? 'Online' : 'Offline'}</span>
              </button>

              {/* Notifications Toggle */}
              <button
                onClick={toggleNotifications}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors ${
                  agentStatus.notificationsEnabled
                    ? 'bg-blue-100 border-blue-300 text-blue-800 hover:bg-blue-200'
                    : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-200'
                }`}
              >
                {agentStatus.notificationsEnabled ? (
                  <Bell className="w-4 h-4" />
                ) : (
                  <BellOff className="w-4 h-4" />
                )}
                <span>Notifications</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Escalations List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">My Escalations</h2>
                <p className="text-sm text-gray-500">
                  {escalations.length} escalation{escalations.length !== 1 ? 's' : ''}
                </p>
              </div>

              <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                {isLoading ? (
                  <div className="p-6 text-center text-gray-500">Loading...</div>
                ) : escalations.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p>No escalations assigned yet</p>
                  </div>
                ) : (
                  escalations.map((escalation) => (
                    <div
                      key={escalation.id}
                      onClick={() => selectEscalation(escalation)}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedEscalation?.id === escalation.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(escalation.status)}`}>
                              {escalation.status}
                            </span>
                            <span className="text-xs text-gray-500">#{escalation.id}</span>
                          </div>
                          <p className="text-sm text-gray-900 line-clamp-2">
                            {escalation.message}
                          </p>
                          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                            <span className="flex items-center">
                              <User className="w-3 h-3 mr-1" />
                              {escalation.user_name || 'Unknown User'}
                            </span>
                            <span className="flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {formatDate(escalation.created_at)}
                            </span>
                          </div>
                        </div>

                        {escalation.status === 'active' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              resolveEscalation(escalation.id);
                            }}
                            className="ml-2 p-1 text-green-600 hover:text-green-800 hover:bg-green-100 rounded"
                            title="Resolve escalation"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-96 flex flex-col">
              {selectedEscalation ? (
                <>
                  {/* Chat Header */}
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Escalation #{selectedEscalation.id}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {selectedEscalation.user_name || 'Unknown User'} • {formatDate(selectedEscalation.created_at)}
                        </p>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedEscalation.status)}`}>
                        {selectedEscalation.status}
                      </span>
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {chatMessages.length === 0 ? (
                      <div className="text-center text-gray-500 py-8">
                        <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p>No messages yet</p>
                        <p className="text-sm">Start the conversation!</p>
                      </div>
                    ) : (
                      chatMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.sender_type === 'agent' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs px-3 py-2 rounded-lg ${
                              msg.sender_type === 'agent'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{msg.message}</p>
                            <p className={`text-xs mt-1 ${
                              msg.sender_type === 'agent' ? 'text-green-100' : 'text-gray-500'
                            }`}>
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Chat Input */}
                  <div className="px-6 py-4 border-t border-gray-200">
                    <div className="flex space-x-3">
                      <input
                        type="text"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                        placeholder="Type your message..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                      <button
                        onClick={sendChatMessage}
                        disabled={!chatMessage.trim()}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Escalation</h3>
                    <p className="text-sm">Choose an escalation from the list to start chatting</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
