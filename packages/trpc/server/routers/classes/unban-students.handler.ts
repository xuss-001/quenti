import { isClassTeacherOrThrow } from "../../lib/queries/classes";
import type { NonNullableUserContext } from "../../lib/types";
import type { TUnbanStudentsSchema } from "./unban-students.schema";

type UnbanStudentsOptions = {
  ctx: NonNullableUserContext;
  input: TUnbanStudentsSchema;
};

export const unbanStudentsHandler = async ({
  ctx,
  input,
}: UnbanStudentsOptions) => {
  await isClassTeacherOrThrow(input.classId, ctx.session.user.id, "mutation");

  await ctx.prisma.classBan.deleteMany({
    where: {
      classId: input.classId,
      userId: {
        in: input.userIds,
      },
    },
  });
};

export default unbanStudentsHandler;
