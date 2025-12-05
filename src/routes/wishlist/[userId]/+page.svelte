<script lang="ts">
    import WishlistItem from "$lib/components/WishlistItem.svelte";
    import { treaty } from "@elysiajs/eden";
    import type { API } from "../../api/[...slugs]/+server";
    import { page } from "$app/state";
    import { error } from "@sveltejs/kit";
    import { onMount } from "svelte";
    import * as Item from "$lib/components/ui/item";
    import { Button } from "$lib/components/ui/button";
    import BackIcon from "@lucide/svelte/icons/arrow-left";
    import { Skeleton } from "$lib/components/ui/skeleton";
    import * as Avatar from "$lib/components/ui/avatar/index.js";

    const { api } = treaty<API>(`https://${page.url.host}`, {
        fetch: {
            credentials: "include",
        },
    });

    const {
        data,
    }: {
        data: {
            session: {
                sessionToken: string;
                user: { id: string; name: string; image: string };
            };
        };
    } = $props();

    if (!page.params.userId) {
        error(404, "User not found");
    }

    let gifts: {
        name: string;
        description: string | null;
        for: string | null;
        id: number;
        receivedBy: string | null;
    }[] = $state([]);

    const fillGifts = async () => {
        const res = await api
            .gifts({ userId: page.params.userId as string })
            .get();

        if (!res.data) return;
        gifts = [];
        gifts.push(...res.data);
    };

    const user = api.user({ userId: page.params.userId as string }).get();

    onMount(() => fillGifts());
</script>

<Item.Root variant="outline">
    <Item.Actions>
        <Button
            variant="outline"
            size="sm"
            onclick={() => {
                window.location.pathname = "/";
            }}><BackIcon /></Button
        >
    </Item.Actions>
    <Item.Content>
        {#await user}
            <Item.Title
                ><Skeleton class="size-8 rounded-full" />
                <Skeleton class="h-4 w-[60px]" /> Wishlist</Item.Title
            >
        {:then user}
            <Item.Title>
                <Avatar.Root>
                    <Avatar.Image src={user.data.image} alt={user.data.name} />
                    <Avatar.Fallback
                        >{user.data.name
                            ?.slice(0, 1)
                            .toUpperCase()}</Avatar.Fallback
                    >
                </Avatar.Root>

                {user.data?.name?.endsWith("s")
                    ? user.data.name + "'"
                    : user.data?.name + "'s"} Wishlist
            </Item.Title>
        {/await}
    </Item.Content>
</Item.Root>

{#each gifts as gift}
    <WishlistItem {fillGifts} item={gift} session={data.session} />
{/each}
