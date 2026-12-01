import { Inngest } from "inngest";
import prisma from "../config/prisma.js";

export const inngest = new Inngest({
    id: "project management",
});

// inngest function to add user data
const syncUserCreation = inngest.createFunction(
    { id: 'sync-user-creation', triggers: { event: 'clerk/user.created' } },
    async ({ event }) => {
        const { data } = event;
        await prisma.user.create({
            data: {
                id: data.id,
                email: data?.email_addresses?.[0]?.email_address,
                name: `${data?.first_name ?? ""} ${data?.last_name ?? ""}`.trim(),
                image: data?.image_url,
            }
        });
    }
);

// inngest function to delete user data
const syncUserDeletion = inngest.createFunction(
    { id: 'sync-user-deletion', triggers: { event: 'clerk/user.deleted' } },
    async ({ event }) => {
        const { data } = event;
        await prisma.user.delete({
            where: {
                id: data.id,
            }
        });
    }
);

// inngest function to update user data
const syncUserUpdate = inngest.createFunction(
    { id: 'sync-user-update', triggers: { event: 'clerk/user.updated' } },
    async ({ event }) => {
        const { data } = event;
        await prisma.user.update({
            where: {
                id: data.id,
            },
            data: {
                email: data?.email_addresses?.[0]?.email_address,
                name: `${data?.first_name ?? ""} ${data?.last_name ?? ""}`.trim(),
                image: data?.image_url,
            }
        });
    }
);

export const functions = [
    syncUserCreation,
    syncUserDeletion,
    syncUserUpdate
];