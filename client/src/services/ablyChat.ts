import * as Ably from "ably";
import { ChatClient, ConnectionStatusChange, ChatMessageEvent, RoomStatusChange } from "@ably/chat";
import { ChatMessage, User } from "../types/chat";

export class AblyChatService {
  private ablyClient: Ably.Realtime;
  private chatClient: ChatClient;
  private room: any;
  private messageCallbacks: ((message: ChatMessage) => void)[] = [];
  private userCallbacks: ((users: User[]) => void)[] = [];
  private connectionCallbacks: ((connected: boolean) => void)[] = [];
  private typingCallbacks: ((username: string, isTyping: boolean) => void)[] = [];

  constructor(apiKey: string) {
    this.ablyClient = new Ably.Realtime({
      key: apiKey,
      clientId: `user-${Math.random().toString(36).substr(2, 9)}`,
    });

    this.chatClient = new ChatClient(this.ablyClient);
    this.setupConnectionListeners();
  }

  private setupConnectionListeners() {
    this.chatClient.connection.onStatusChange((change: ConnectionStatusChange) => {
      console.log("Connection state changed to", change.current);
      const isConnected = change.current === 'connected';
      this.connectionCallbacks.forEach(callback => callback(isConnected));
    });
  }

  async connectToRoom(roomId: string = "pacifichetchat") {
    try {
      this.room = await this.chatClient.rooms.get(roomId);
      
      this.room.onStatusChange((change: RoomStatusChange) => {
        console.log("Room state changed to", change.current);
      });

      const { unsubscribe: messageUnsubscribe } = this.room.messages.subscribe(
        (message: ChatMessageEvent) => {
          const chatMessage: ChatMessage = {
            id: Math.random().toString(),
            username: 'Anonymous', // We'll get this from the member data later
            message: message.message.text || '',
            timestamp: new Date().toISOString(),
          };
          
          this.messageCallbacks.forEach(callback => callback(chatMessage));
        }
      );

      await this.room.attach();
      console.log("Connected to room:", roomId);
      
      return messageUnsubscribe;
    } catch (error) {
      console.error("Error connecting to room:", error);
      throw error;
    }
  }

  async sendMessage(message: string) {
    if (!this.room) {
      throw new Error("Not connected to a room");
    }

    try {
      await this.room.messages.send({
        text: message,
      });
    } catch (error) {
      console.error("Error sending message:", error);
      throw error;
    }
  }

  async updateUsername(username: string) {
    if (!this.ablyClient) {
      throw new Error("Ably client not initialized");
    }

    try {
      // For now, we'll just store the username locally
      // In a real implementation, you'd need to reconnect with a new clientId
      console.log("Username updated to:", username);
      
      // Update the room member profile if possible
      if (this.room) {
        try {
          await this.room.members.updateProfile({
            displayName: username,
          });
        } catch (error) {
          console.log("Could not update profile:", error);
        }
      }
    } catch (error) {
      console.error("Error updating username:", error);
      throw error;
    }
  }

  onMessage(callback: (message: ChatMessage) => void) {
    this.messageCallbacks.push(callback);
  }

  onUsersChange(callback: (users: User[]) => void) {
    this.userCallbacks.push(callback);
  }

  onConnectionChange(callback: (connected: boolean) => void) {
    this.connectionCallbacks.push(callback);
  }

  onTypingChange(callback: (username: string, isTyping: boolean) => void) {
    this.typingCallbacks.push(callback);
  }

  async disconnect() {
    if (this.room) {
      await this.chatClient.rooms.release(this.room.roomId);
    }
    await this.ablyClient.close();
  }
}
