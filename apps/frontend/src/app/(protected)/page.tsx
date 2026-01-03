import { CreatePost } from '@/components/post/create-post'
import { PostFeed } from '@/components/post/post-feed'
import { RightSidebar } from '@/components/layout/right-sidebar'

export default function HomePage() {
    return (
        <div className="container py-6 flex gap-6 justify-center">
            <div className="w-full max-w-2xl space-y-6">
                <CreatePost />
                <PostFeed />
            </div>
            <RightSidebar />
        </div>
    )
}
