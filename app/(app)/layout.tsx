import { AppShell } from "@/components/app/AppShell";
import { CartSheet } from "@/components/app/CartSheet";
import { ChatSheet } from "@/components/app/ChatSheet";
import { Header } from "@/components/app/Header";
import { Toaster } from "@/components/ui/sonner";
import { CartStoreProvider } from "@/lib/store/cart-store-provider";
import { ChatStoreProvider } from "@/lib/store/chat-store-provider";
import { SanityLive } from "@/sanity/lib/live";
import {ClerkProvider} from "@clerk/nextjs";

function Layout({children}: {children: React.ReactNode}){
    return(
        <ClerkProvider dynamic>
            <CartStoreProvider>
                <ChatStoreProvider>
                    <AppShell>
                        <Header />
                        <main>{children}</main>
                    </AppShell>
                    <CartSheet />
                    <ChatSheet />
                    <SanityLive />
                    <Toaster position="bottom-center" />
                </ChatStoreProvider>
            </CartStoreProvider>
        </ClerkProvider>
    )
}

export default Layout