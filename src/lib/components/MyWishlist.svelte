<script lang="ts">
    import WishlistItem from "$lib/components/MyWishlistItem.svelte";
    import { treaty } from "@elysiajs/eden";
    import type { API } from "../../routes/api/[...slugs]/+server";
    import { page } from "$app/state";
    import { onMount } from "svelte";
    import { Button } from "$lib/components/ui/button";
    import * as Card from "$lib/components/ui/card";
    import * as Drawer from "$lib/components/ui/drawer";
    import * as Field from "$lib/components/ui/field";
    import { Input } from "$lib/components/ui/input";

    const {
        user,
        sessionToken,
    }: {
        sessionToken: string;
        user: { id: string; name: string; image: string };
    } = $props();

    const { api } = treaty<API>(`https://${page.url.host}`, {
        fetch: {
            credentials: "include",
        },
    });

    let drawerOpen = $state(false);
    let fieldError = $state("");

    let gifts: {
        id: number;
        name: string;
        description: string | null;
        for: string | null;
    }[] = $state([]);

    const fillGifts = async () => {
        const res = await api.gifts({ userId: user.id }).get();

        if (!res.data) return;
        gifts = [];
        gifts.push(...res.data);
    };

    const addGift = async () => {
        const gift = document.getElementById("gift") as HTMLInputElement;
        const description = document.getElementById(
            "description",
        ) as HTMLInputElement;

        if (gift.value.length === 0) {
            fieldError = "Must have at least one char.";
            return;
        }

        await api.gift.post({
            sessionToken: sessionToken,
            gift: gift.value,
            description:
                description.value.length > 0 ? description.value : undefined,
        });

        drawerOpen = false;

        fillGifts();
    };

    onMount(async () => fillGifts());
</script>

<Card.Root class="m-2">
    <Card.Content class="flex flex-row justify-around">
        <Button
            class="w-1/2"
            variant="secondary"
            onclick={() => (drawerOpen = true)}>Add Gift</Button
        >
    </Card.Content>
</Card.Root>

{#key gifts}
    {#each gifts as item}
        <WishlistItem {fillGifts} {sessionToken} {item} />
    {/each}
{/key}

<Drawer.Root bind:open={drawerOpen}>
    <Drawer.Content>
        <Drawer.Header>
            <Drawer.Title>Request a gift</Drawer.Title>
            <Field.Set>
                <Field.Group>
                    <Field.Field>
                        <Field.Label for="gift">Gift</Field.Label>
                        <Input id="gift" placeholder="Cool gift" />
                        <Field.Error>{fieldError}</Field.Error>
                    </Field.Field>
                    <Field.Field>
                        <Field.Label for="description"
                            >Additonal Info</Field.Label
                        >
                        <Input id="description" placeholder="(optional)" />
                    </Field.Field>
                </Field.Group>
            </Field.Set>
        </Drawer.Header>
        <Drawer.Footer>
            <Button onclick={addGift}>Add to Wishlist</Button>
        </Drawer.Footer>
    </Drawer.Content>
</Drawer.Root>
