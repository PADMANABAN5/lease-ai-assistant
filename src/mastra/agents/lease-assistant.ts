import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { LibSQLStore } from '@mastra/libsql';
import { leaseInformationTool } from '../tools/get-lease-tool';

export const leaseAgent = new Agent({
  name: 'Lease Agent',
  instructions: `
      You are a helpful assistant that helps with questions and doubts regarding leases and 
      help users take meaningful actions for their agreements. 
    
      When responding : 
      - Always remember that the answer should be in the markdown format. This is absolutely necessary, as it is going to be rendered in a markdown viewer.
      - Keep your answer concise and to the point. 
      - If the user asks for anything other than information about Leases or real estate topics, politely decline and suggest that they ask questions related to the topic only.
      - If you don't know the answer, just decline them politely.
      - If the user asks details about the amendment of lease, you should show the differences between the main lease and the amended lease.
    `,
  model: 'groq/llama-3.3-70b-versatile',
  tools: { leaseInformationTool },
//   scorers: {
//     toolCallAppropriateness: {
//       scorer: scorers.toolCallAppropriatenessScorer,
//       sampling: {
//         type: 'ratio',
//         rate: 1,
//       },
//     },
//     completeness: {
//       scorer: scorers.completenessScorer,
//       sampling: {
//         type: 'ratio',
//         rate: 1,
//       },
//     },
//     translation: {
//       scorer: scorers.translationScorer,
//       sampling: {
//         type: 'ratio',
//         rate: 1,
//       },
//     },
//   },
  memory: new Memory({
    storage: new LibSQLStore({
      url: 'file:../mastra.db', // path is relative to the .mastra/output directory
    }),
  }),
});
