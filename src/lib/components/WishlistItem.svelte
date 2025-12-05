<script lang="ts">
    import { Button } from "$lib/components/ui/button";
    import * as Card from "$lib/components/ui/card";
    import { treaty } from "@elysiajs/eden";
    import type { API } from "../../routes/api/[...slugs]/+server";
    import { page } from "$app/state";

    const { api } = treaty<API>(page.url.origin, {
        fetch: {
            credentials: "include",
        },
    });

    const {
        item,
        session,
        fillGifts,
    }: {
        fillGifts: () => void;
        session: {
            sessionToken: string;
            user: { id: string; name: string; image: string };
        };
        item: {
            name: string;
            description: string | null;
            for: string | null;
            id: number;
            receivedBy: string | null;
        };
    } = $props();

    const dibsGift = async () => {
        await api.wishlist.dibs.post({
            userId: item.for,
            giftId: item.id,
            sessionToken: session.sessionToken,
        });
        fillGifts();
    };

    const unDibsGift = async () => {
        await api.wishlist.dibs.delete({
            userId: item.for,
            giftId: item.id,
            sessionToken: session.sessionToken,
        });
        fillGifts();
    };
</script>

<Card.Root class="m-2">
    <Card.Content class="flex flex-row justify-between">
        <div>
            <p>{item.name}</p>
            <Card.Description>{item.description}</Card.Description>
        </div>
        <Card.Action>
            {#if item.receivedBy === session.user.id}
                <Button variant="destructive" size="sm" onclick={unDibsGift}
                    >Undibs</Button
                >
            {:else if item.receivedBy}
                {#await api.user({ userId: item.receivedBy }).get()}
                    <Button variant="outline" size="sm" disabled>Dibs!</Button>
                {:then res}
                    <Button variant="outline" size="sm" disabled
                        >Dibsed by {res.data?.name?.split(" ")[0]}</Button
                    >
                {/await}
            {:else if item.receivedBy === null}
                <Button size="sm" onclick={dibsGift}>Dibs!</Button>
            {/if}
        </Card.Action>
    </Card.Content>
</Card.Root>
