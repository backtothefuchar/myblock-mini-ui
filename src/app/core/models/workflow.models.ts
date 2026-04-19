export interface Workflow {
  id: number;
  clientId: number;
  status: string;
  w2Received: boolean;
  idVerified: boolean;
  returnReviewed: boolean;
  readyToFile: boolean;
}