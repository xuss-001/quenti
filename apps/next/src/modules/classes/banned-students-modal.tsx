import React from "react";

import { Modal } from "@quenti/components/modal";
import { avatarUrl } from "@quenti/lib/avatar";
import { api } from "@quenti/trpc";

import {
  Avatar,
  Box,
  Button,
  ButtonGroup,
  HStack,
  IconButton,
  ScaleFade,
  Stack,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";

import { IconBan, IconUserCheck } from "@tabler/icons-react";

import { useClass } from "../../hooks/use-class";

export interface BannedStudentsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BannedStudentsModal: React.FC<BannedStudentsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { data: class_ } = useClass();
  const utils = api.useUtils();

  const { data: bannedStudents, isLoading } =
    api.classes.getBannedStudents.useQuery(
      {
        classId: class_?.id || "",
      },
      {
        enabled: isOpen && !!class_?.id,
      },
    );

  const unbanStudent = api.classes.unbanStudents.useMutation({
    onSuccess: async () => {
      await utils.classes.getBannedStudents.invalidate();
      await utils.classes.getStudents.invalidate();
      await utils.classes.get.invalidate();
    },
  });

  const [unbanConfirm, setUnbanConfirm] = React.useState<string | null>(null);

  const borderColor = useColorModeValue("gray.200", "gray.700");
  const bg = useColorModeValue("white", "gray.800");
  const hoverBg = useColorModeValue("gray.50", "gray.750");
  const muted = useColorModeValue("gray.600", "gray.400");

  const handleUnban = (userId: string) => {
    if (!class_?.id) return;
    unbanStudent.mutate({
      classId: class_.id,
      userIds: [userId],
    });
    setUnbanConfirm(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <Modal.Overlay />
      <Modal.Content minW="600px" w="600px">
        <Modal.Body maxH="70vh" overflowY="auto">
          <Modal.Heading>
            <HStack spacing="3">
              <IconBan size={24} />
              <Text>Banned Students</Text>
            </HStack>
          </Modal.Heading>
          <Text color={muted} mb="4">
            These students have been restricted from joining this class. You can
            remove their ban to allow them to rejoin.
          </Text>

          {isLoading ? (
            <Stack spacing="3">
              {Array.from({ length: 5 }).map((_, i) => (
                <HStack
                  key={i}
                  p="4"
                  borderBottom="1px solid"
                  borderColor={borderColor}
                >
                  <Avatar size="md" bg="gray.200" />
                  <Stack flex="1">
                    <Box w="150px" h="16px" bg="gray.200" rounded="md" />
                    <Box w="100px" h="12px" bg="gray.200" rounded="md" mt="2" />
                  </Stack>
                </HStack>
              ))}
            </Stack>
          ) : !bannedStudents?.length ? (
            <ScaleFade in={!bannedStudents?.length}>
              <Stack
                py="8"
                px="4"
                alignItems="center"
                justifyContent="center"
                textAlign="center"
                spacing="3"
              >
                <IconUserCheck size={48} color="gray.400" />
                <Text color={muted}>
                  No students are currently banned from this class.
                </Text>
              </Stack>
            </ScaleFade>
          ) : (
            <Stack spacing="0">
              {bannedStudents.map((ban) => (
                <HStack
                  key={ban.id}
                  p="4"
                  borderBottom="1px solid"
                  borderColor={borderColor}
                  _last={{ borderBottomWidth: 0 }}
                  bg={bg}
                  transition="background-color 0.2s"
                  _hover={{ bg: hoverBg }}
                >
                  <Avatar
                    size="md"
                    src={ban.user ? avatarUrl(ban.user) : undefined}
                    name={ban.user?.name || ban.email}
                  />
                  <Stack flex="1" spacing="1">
                    <Text fontWeight={600}>
                      {ban.user?.name || "Unknown User"}
                    </Text>
                    <Text fontSize="sm" color={muted}>
                      {ban.user?.username
                        ? `@${ban.user.username}`
                        : ban.email}
                    </Text>
                  </Stack>
                  {unbanConfirm === ban.userId ? (
                    <HStack spacing="2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setUnbanConfirm(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        colorScheme="green"
                        isLoading={unbanStudent.isLoading}
                        onClick={() => handleUnban(ban.userId!)}
                      >
                        Confirm
                      </Button>
                    </HStack>
                  ) : (
                    <IconButton
                      aria-label="Unban student"
                      icon={<IconUserCheck size={18} />}
                      variant="ghost"
                      colorScheme="green"
                      onClick={() => setUnbanConfirm(ban.userId!)}
                    />
                  )}
                </HStack>
              ))}
            </Stack>
          )}
        </Modal.Body>
        <Modal.Divider />
        <Modal.Footer>
          <ButtonGroup>
            <Button variant="ghost" colorScheme="gray" onClick={onClose}>
              Close
            </Button>
          </ButtonGroup>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
};
