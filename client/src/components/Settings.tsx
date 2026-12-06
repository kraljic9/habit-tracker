import { useEffect, useState } from "react"
import { DashboardLayout } from "./DashboardLayout"
import { useCardButtonHooks } from "../hooks/useCardButtonHooks"
import type { User } from "../types"


function Settings() {

    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('currentUser')
        return saved ? JSON.parse(saved) : null
    })

    const [isLogedIn, setIsLogedIn] = useState<boolean>(!!currentUser)
        
    const {habits, handleAddHabit} = useCardButtonHooks(
                 currentUser?.id ? currentUser.id : undefined
             );

    useEffect(() => {
            if (currentUser) {
                localStorage.setItem('currentUser', JSON.stringify(currentUser))
            } else {
                localStorage.removeItem('currentUser')
            }
        }, [currentUser])

    return (<>
    <DashboardLayout
        currentUser={currentUser} 
        setCurrentUser={setCurrentUser} 
        isLogedIn={isLogedIn} 
        setIsLogedIn={setIsLogedIn}
        handleAddHabit={handleAddHabit}
        title="Settings"
    >
        <></>
        
    </DashboardLayout>
    </>)
}

export default Settings