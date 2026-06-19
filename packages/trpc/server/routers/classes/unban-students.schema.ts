import { z } from "zod";

export const ZUnbanStudentsSchema = z.object({
  classId: z.string().cuid2(),
  userIds: z.array(z.string().cuid2()),
});

export type TUnbanStudentsSchema = z.infer<typeof ZUnbanStudentsSchema>;
