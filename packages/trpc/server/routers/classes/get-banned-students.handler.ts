import { isClassTeacherOrThrow } from "../../lib/queries/classes";
import type { NonNullableUserContext } from "../../lib/types";
import type { TGetBannedStudentsSchema } from "./get-banned-students.schema";

type GetBannedStudentsOptions = {
  ctx: NonNullableUserContext;
  input: TGetBannedStudentsSchema;
};

export const getBannedStudentsHandler = async ({
  ctx,
  input,
}: GetBannedStudentsOptions) => {
  await isClassTeacherOrThrow(input.classId, ctx.session.user.id, "query");

  const bans = await ctx.prisma.classBan.findMany({
    where: {
      classId: input.classId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
          email: true,
        },
      },
    },
  });

  return bans
    .map((ban) => ({
      id: ban.id,
      userId: ban.userId,
      email: ban.email,
      user: ban.user
        ? {
            id: ban.user.id,
            name: ban.user.name,
            username: ban.user.username,
            image: ban.user.image,
            email: ban.user.email,
          }
        : null,
    }))
    .sort((a, b) => {
      const nameA = a.user?.name || a.email || "";
      const nameB = b.user?.name || b.email || "";
      return nameA.localeCompare(nameB);
    });
};

export default getBannedStudentsHandler;
