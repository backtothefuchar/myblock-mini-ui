export interface MessageItem {
  id: number;
  clientId: number;
  senderUserId: number;
  senderRole: string;
  content: string;
  sentAt: string;
}