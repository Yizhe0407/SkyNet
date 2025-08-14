"use client"
import React, { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Plus } from "lucide-react"
import { countyWithTowns } from "@/lib/place";
import { toast } from 'react-hot-toast'

export default function SelectPlace() {
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const { user } = useUser();

  const handleAddLocation = async () => {
    if (selectedCity && selectedDistrict) {
      console.log(`已選擇: ${selectedCity} - ${selectedDistrict}`);

      const username = user?.id;

      const response = await fetch("/api/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: username,
          city: selectedCity,
          town: selectedDistrict,
        }),
      });
      if (!response.ok) {
        if (response.status === 409) {
          toast.error("資料已存在，請勿重複新增");
        } else {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return;
      }
      toast.success("已成功加入收藏清單");
    }
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <MapPin className="h-5 w-5 text-blue-500" />
        <h2 className="text-lg font-semibold text-gray-900">選擇追蹤地區</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="city" className="text-sm font-medium text-gray-700">縣市</Label>
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger className="w-full h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
              <SelectValue placeholder="請選擇縣市" />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(countyWithTowns).map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="district" className="text-sm font-medium text-gray-700">鄉鎮區</Label>
          <Select
            value={selectedDistrict}
            onValueChange={setSelectedDistrict}
            disabled={!selectedCity}
          >
            <SelectTrigger className="w-full h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed">
              <SelectValue placeholder="請選擇鄉鎮區" />
            </SelectTrigger>
            <SelectContent>
              {selectedCity &&
                countyWithTowns[selectedCity as keyof typeof countyWithTowns]?.map(
                  (district: string) => (
                    <SelectItem key={district} value={district}>
                      {district}
                    </SelectItem>
                  )
                )}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="pt-2">
        <Button
          onClick={handleAddLocation}
          disabled={!selectedCity || !selectedDistrict}
          className="w-full h-11 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          加入收藏清單
        </Button>
      </div>
    </div>
  );
}
