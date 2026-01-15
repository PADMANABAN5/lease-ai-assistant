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
  execute: async ({ context, runtimeContext }) => {
    const user_id: string = runtimeContext.get("user_id");
    const lease_id: string = runtimeContext.get("lease_id");
    const organization_id: string = runtimeContext.get("organization_id");
    const leaseInformation = await LeaseModel.getByIdFull(lease_id, {organization_id, user_id});
    return { leaseInformation: leaseInformation || {} };
  },
});

