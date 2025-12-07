<script lang="ts">
import { SignIn } from "@auth/sveltekit/components";
import MyWishlist from "$lib/components/MyWishlist.svelte";
import * as Tabs from "$lib/components/ui/tabs";
import Wishlists from "$lib/components/Wishlists.svelte";
import * as Card from "$lib/components/ui/card";
import { Button } from "$lib/components/ui/button";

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

<Card.Root class="w-full max-w-sm">
    <Card.Content class="flex flex-row justify-around">
        <Button class="w-1/2">
            <SignIn provider="google" signInPage="signin" />
        </Button>
    </Card.Content>
</Card.Root>
{/if}
