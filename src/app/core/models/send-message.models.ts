export interface SendMessageRequest {
  clientId: number;
  senderUserId: number;
  senderRole: string;
  content: string;
}