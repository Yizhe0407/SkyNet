// app/page.tsx
import {
  SignInButton,
  SignedIn,
  SignedOut,
} from "@clerk/nextjs";
import React from "react";
import { Button } from "@/components/ui/button";
import SelectPlace from '@/components/SelectPlace';


export default function HomePage() {
  return (
    <>
      <SignedOut>
        <main className="flex px-4 h-full justify-center flex-col md:flex-row max-w-5xl mx-auto">
          <div className="flex flex-col items-center justify-center text-center py-12 px-4">
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              SkyNet－為您打造個性化的天氣清單
            </h1>
            <p className="text-base sm:text-xl mb-8 max-w-2xl text-gray-700">
              在 SkyNet，您可以客製化個人的天氣清單，輕鬆掌握您關注地區的最新天氣動態。無論是日常生活還是旅行計劃，我們的精準氣象資訊，讓您隨時做好萬全準備！
            </p>
            <SignInButton>
              <Button
                className="bg-[#ba704f] hover:bg-[#C47F5E] text-white border-none px-8 py-3 text-lg font-semibold shadow"
                variant="outline"
              >
                開始使用
              </Button>
            </SignInButton>
          </div>
        </main>
      </SignedOut>
      <SignedIn>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              建立您的天氣追蹤清單
            </h1>
            <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
              選擇您想追蹤的縣市與鄉鎮，隨時掌握地區的天氣動態
            </p>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <SelectPlace />
          </div>
        </div>
      </SignedIn>
    </>
  );
}
