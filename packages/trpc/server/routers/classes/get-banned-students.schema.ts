import { z } from "zod";

export const ZGetBannedStudentsSchema = z.object({
  classId: z.string().cuid2(),
});

export type TGetBannedStudentsSchema = z.infer<typeof ZGetBannedStudentsSchema>;
