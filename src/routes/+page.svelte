<script lang="ts">
    import { SignIn } from "@auth/sveltekit/components";
    import * as Card from "$lib/components/ui/card";
    import MyWishlist from "$lib/components/MyWishlist.svelte";
    import * as Tabs from "$lib/components/ui/tabs";
    import Wishlists from "$lib/components/Wishlists.svelte";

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
</script>

{#if data.session}
    <Tabs.Root value="group" class="mt-2 mx-2">
        <Tabs.List class="w-full">
            <Tabs.Trigger value="group">Wishlists</Tabs.Trigger>
            <Tabs.Trigger value="self">My Wishlist</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="self">
            <MyWishlist
                user={data.session.user}
                sessionToken={data.session.sessionToken}
            />
        </Tabs.Content>
        <Tabs.Content value="group">
            <Wishlists user={data.session.user.id} />
        </Tabs.Content>
    </Tabs.Root>
{:else}
    <SignIn provider="google" signInPage="signin" />
{/if}

<!-- <div
    class="w-full bg-card text-card-foreground rounded-br-2xl rounded-bl-2xl border shadow-sm h-10 text-center mb-10"
>
    <h1 class="font-semibold">Wishlists</h1>
</div>

<MyWishlist user={data.session.user}/> -->
