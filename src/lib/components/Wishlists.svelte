<script lang="ts">
    import { Button } from "$lib/components/ui/button";
    import * as Card from "$lib/components/ui/card";
    import { treaty } from "@elysiajs/eden";
    import type { API } from "../../routes/api/[...slugs]/+server";
    import { page } from "$app/state";
    import { onMount } from "svelte";
    import * as Avatar from "$lib/components/ui/avatar/index.js";

    const {
        user,
    }: {
        user: string;
    } = $props();

    const { api } = treaty<API>(`https://${page.url.host}`, {
        fetch: {
            credentials: "include",
        },
    });

    const users: {
        id: string;
        image: string | null;
        name: string | null;
    }[] = $state([]);

    onMount(async () => {
        const res = await api.wishlist({ userId: user }).get();

        if (!res.data) return;
        users.push(...res.data);
    });
</script>

{#key users}
    {#each users as user}
        <Card.Root class="m-2">
            <Card.Content class="flex flex-row justify-between">
                <div class="flex flex-row">
                    <div>
                        <Avatar.Root>
                            <Avatar.Image src={user.image} alt={user.name} />
                            <Avatar.Fallback
                                >{user.name
                                    ?.slice(0, 1)
                                    .toUpperCase()}</Avatar.Fallback
                            >
                        </Avatar.Root>
                    </div>
                    <div>
                        <p class="align-middle font-semibold ml-2">
                            {user.name}
                        </p>
                    </div>
                </div>
                <Card.Action>
                    <Button
                        onclick={() => {
                            window.location.pathname = `/wishlist/${user.id}`;
                        }}>Wishlist</Button
                    >
                </Card.Action>
            </Card.Content>
        </Card.Root>
    {/each}
{/key}
