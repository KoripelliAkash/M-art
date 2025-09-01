import { authenticatedRequest } from './api';

export const sendMessage = async (message) => {
  return authenticatedRequest('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
};