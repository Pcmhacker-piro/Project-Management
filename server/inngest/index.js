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

//inngest function to create workspace
const workspaceCreation = inngest.createFunction(
    { id: 'workspace-creation', triggers: { event: 'clerk/organization.created' } },
    async ({ event }) => {
        const { data } = event;
        await prisma.workspace.create({
            data: {
                id: data.id,
                name: data.name,
                slug: data.slug,
                onwerId: data.created_by,
                image_url: data.image_url,
            }
        });

        //Add creator as an Admin
        await prisma.workSpaceMember.create({
            data: {
                userId: data.created_by,
                workspaceId: data.id,
                role: "ADMIN"
            }
        });
    }
);

//inngest function to update workspace
const workspaceUpdation = inngest.createFunction(
    { id: 'workspace-updation', triggers: { event: 'clerk/organization.update' } },
    async ({event}) => {
        const {data} = event;
        await prisma.workspace.update({
            where: {
                id: data.id,
            },
            data: {
                name: data.name,
                slug: data.slug,
                image_url: data.image_url,
            }
        });
    }
)

//inngest workspace deletion
const deleteWorkSapce = inngest.createFunction(
    { id: 'workspace-deletion', triggers: { event: 'clerk/organization.deleted' } },
    async ({event}) => {
        const {data} = event;
        await prisma.workspace.delete({
            where: {
                id: data.id,
            }
        });
    }
)

//inngest fuction to save workspace  member  data to a database
const syncWorkSpaceMember = inngest.createFunction(
    { id: 'workspace-member-sync', triggers: { event: 'clerk/organizationInvitation.accepted' } },
    async ({event}) => {
        const {data} = event;
        await prisma.workSpaceMember.create({
            data: {
                userId: data.user.id,
                workspaceId: data.organization_id,
                role: String(data.role).toUpperCase(),
            }
        });
    }
)


export const functions = [
    syncUserCreation,
    syncUserDeletion,
    syncUserUpdate,
    workspaceCreation,
    workspaceUpdation,
    deleteWorkSapce,
    syncWorkSpaceMember
];