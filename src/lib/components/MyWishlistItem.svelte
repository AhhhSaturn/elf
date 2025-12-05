<script lang="ts">
    import { Button } from "$lib/components/ui/button";
    import * as Card from "$lib/components/ui/card";
    import { treaty } from "@elysiajs/eden";
    import type { API } from "../../routes/api/[...slugs]/+server";
    import { page } from "$app/state";

    const { api } = treaty<API>(`https://${page.url.host}`, {
        fetch: {
            credentials: "include",
        },
    });

    const {
        item,
        sessionToken,
        fillGifts,
    }: {
        fillGifts: () => void;
        sessionToken: string;
        item: {
            id: number;
            name: string;
            description: string | null;
        };
    } = $props();

    const deleteGift = async () => {
        await api.gift.delete({
            gift: item.id,
            sessionToken,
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
            <Button variant="destructive" size="sm" onclick={deleteGift}
                >Remove</Button
            >
        </Card.Action>
    </Card.Content>
</Card.Root>
