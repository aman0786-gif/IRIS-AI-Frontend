
import api from "./api";


export interface Chat {
  id: number;
  title: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id: number;
  chatId: number;
  role: string;
  content: string;
  createdAt?: string;
}

export interface CreateChatData {
  title: string;
}

export interface SendMessageData {
  content: string;
}

const chatService = {
  // Create new chat
  createChat: async (data: CreateChatData) => {
    const response = await api.post("/Chat/create", data);
    return response.data;
  },

  // Get logged-in user's chats
  getMyChats: async () => {
    const response = await api.get("/Chat/my-chats");
    return response.data;
  },

  // Get messages of selected chat
  getMessages: async (chatId: number) => {
    const response = await api.get(`/Chat/${chatId}/messages`);
    return response.data;
  },

  // Send message to Gemini
  sendMessage: async (chatId: number, data: SendMessageData) => {
    const response = await api.post(
      `/Chat/${chatId}/messages`,
      data
    );
    return response.data;
  },

  // Delete chat
  deleteChat: async (chatId: number) => {
    const response = await api.delete(`/Chat/${chatId}`);
    return response.data;
  },

  // Rename chat
  renameChat: async (chatId: number, title: string) => {
    const response = await api.put(`/Chat/${chatId}/rename`, {
      title,
    });
    return response.data;
  },
};

export default chatService;
