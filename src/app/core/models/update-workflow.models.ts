export interface UpdateWorkflowRequest {
  status: string;
  w2Received: boolean;
  idVerified: boolean;
  returnReviewed: boolean;
  readyToFile: boolean;
}