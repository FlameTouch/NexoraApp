import {ClerkProvider} from "@clerk/nextjs";

function Layout({children}: {children: React.ReactNode}){
    return(
        <ClerkProvider>
            <main>Layout</main>
        </ClerkProvider>
    )
}

export default Layout