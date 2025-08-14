"use client";
import { SignedIn, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Navigation() {
  const router = useRouter();

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => router.push("/")}
            className="text-xl font-semibold text-gray-900 hover:text-blue-600"
          >
            SkyNet
          </button>

          {/* 用戶操作 */}
          <SignedIn>
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/")}
                className="p-2"
              >
                <Plus className="h-4 w-4" />
              </Button>

              <Button
                onClick={() => router.push("/dashboard")}
                size="sm"
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                我的天氣
              </Button>

              <UserButton />
            </div>
          </SignedIn>
        </div>
      </div>
    </nav>
  );
}