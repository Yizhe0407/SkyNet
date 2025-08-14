"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Heart, Trash2, Eye, MapPin, Plus } from "lucide-react";
import { useUser } from "@clerk/nextjs";

interface LocationData {
  id: string;
  city: string;
  town: string;
  createdAt?: unknown;
}

export default function ProfilePage() {
  const { user } = useUser();
  const router = useRouter();
  const [favorites, setFavorites] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      console.log("使用者尚未載入");
      setLoading(false);
      return;
    }

    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/search?id=${user.id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("搜尋結果:", data);

        if (data.data) {
          setFavorites(data.data);
        }
      } catch (error) {
        console.error("API 錯誤:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user?.id]);

  // 處理查看天氣按鈕點擊
  const handleViewWeather = (location: LocationData) => {
    const params = new URLSearchParams({
      city: location.city,
      district: location.town,
    });
    router.push(`/forecast?${params.toString()}`);
  };

  // 處理刪除收藏
  const handleRemoveFavorite = async (id: string, town: string) => {
    try {
      if (!id || !town) {
        throw new Error("缺少ID或地區名稱");
      }
      
      // 樂觀更新 UI
      setFavorites((currentFavorites) => 
        currentFavorites.filter((location) => location.town !== town)
      );

      const response = await fetch("/api/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, town }),
      });
      
      if (!response.ok) {
        // 如果 API 失敗，恢復原狀態
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error("刪除收藏失敗:", error);
      // 重新獲取數據以確保狀態正確
      if (user?.id) {
        const response = await fetch(`/api/search?id=${user.id}`);
        if (response.ok) {
          const data = await response.json();
          if (data.data) {
            setFavorites(data.data);
          }
        }
      }
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8 max-w-6xl">
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">個人頁面</h1>
        <p className="text-gray-600 text-sm sm:text-base">管理您的天氣收藏清單</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 sm:p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Heart className="h-5 w-5 text-red-500" />
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900">收藏清單</h2>
                <p className="text-sm text-gray-500">您收藏的地區天氣追蹤清單</p>
              </div>
            </div>
            <div className="bg-gray-100 text-gray-700 px-2 sm:px-3 py-1 rounded-md text-sm font-medium">
              {favorites.length} 個地區
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {loading ? (
            <div className="text-center py-12 sm:py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-500">載入中...</p>
            </div>
          ) : favorites.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">尚未收藏任何地區</h3>
              <p className="text-gray-500 mb-6 text-sm sm:text-base">
                開始建立您的專屬天氣追蹤清單
              </p>
              <Button 
                onClick={() => router.push('/')}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                <MapPin className="h-4 w-4 mr-2" />
                添加收藏地區
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {favorites.map((location: LocationData) => (
                  <div
                    key={location.id}
                    className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-base truncate">
                          {location.city}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1">
                          {location.town}
                        </p>
                      </div>
                      <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 ml-2" />
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-sm"
                        onClick={() => handleViewWeather(location)}
                      >
                        <Eye className="h-4 w-4 mr-1 sm:mr-2" />
                        <span className="hidden sm:inline">查看天氣</span>
                        <span className="sm:hidden">查看</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 border-red-200"
                        onClick={() => user?.id && handleRemoveFavorite(user.id, location.town)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="text-center">
                  <Button 
                    onClick={() => router.push('/')}
                    variant="outline"
                    className="bg-white hover:bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    添加更多地區
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
