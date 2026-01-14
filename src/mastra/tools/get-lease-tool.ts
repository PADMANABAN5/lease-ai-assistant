import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { LeaseModel } from '../../models/lease';

export const leaseInformationTool = createTool({
  id: 'get-lease-information',
  description: `
  This tool is used to get information about the current user's lease and other documents.
  `,
  inputSchema: z.object({
    prompt: z.string().describe('User question or prompt that needs to be answered'),
  }),
  outputSchema: z.object({ leaseInformation: z.any() }).describe(`The current user's lease and other documents`),
  execute: async ({ context }) => {
    const leaseInformation = await LeaseModel.getByIdFull(context.lease_id, context.user);
    return { leaseInformation: leaseInformation || {} };
  },
});

