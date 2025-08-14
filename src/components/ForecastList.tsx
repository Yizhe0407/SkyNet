"use client";
import { useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import { countyApiUrls } from "@/lib/place";
import processWeatherData, { DailyForecast } from "@/lib/weather";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import WeatherIcon from "./WeatherIcon";

export default function NewForecastList() {
  const [weatherInfo, setWeatherInfo] = React.useState<DailyForecast[] | null>(
    null
  );
  const searchParams = useSearchParams();
  useEffect(() => {
    const city = searchParams.get("city");
    const district = searchParams.get("district");
    if (!city || !district) {
      return;
    }
    const apiUrl = countyApiUrls[city];
    if (!apiUrl) {
      return;
    }
    const elementNames =
      "溫度,體感溫度,風向,3小時降雨機率,舒適度指數,天氣現象,天氣預報綜合描述,相對濕度";
    const finalUrl = `${apiUrl}?Authorization=${
      process.env.NEXT_PUBLIC_CWA_API_KEY
    }&LocationName=${encodeURIComponent(
      district
    )}&elementNames=${encodeURIComponent(elementNames)}`;

    const fetchWeatherData = async () => {
      try {
        const response = await fetch(finalUrl, {
          headers: {
            accept: "application/json",
          },
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        const info = data.records.Locations?.[0].Location?.[0].WeatherElement;

        if (info) {
          const processedData = processWeatherData(info);
          setWeatherInfo(processedData);
        }
      } catch (error) {
        console.error("Error fetching weather data:", error);
      }
    };
    fetchWeatherData();
  }, [searchParams]);

  useEffect(() => {
    console.log("Weather data:", weatherInfo);
  }, [weatherInfo]);

  if (!weatherInfo) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-gray-200 border-t-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-500">載入天氣資料中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* 標題區域 */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            {searchParams.get("city")} - {searchParams.get("district")}
          </h1>
          <p className="text-gray-600">未來 3 天氣預報</p>
        </div>
      </div>

      {/* 天氣預報列表 */}
      <div className="space-y-4">
        {weatherInfo.map((day, index) => (
          <div key={day.date} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <Accordion type="single" collapsible>
              <AccordionItem value="item-1" className="border-none">
                <AccordionTrigger className="px-6 py-4 hover:bg-gray-50 transition-colors [&[data-state=open]>svg]:rotate-180 hover:no-underline">
                  <div className="flex items-center justify-between w-full mr-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <WeatherIcon code={day.weatherCode} className="w-10 h-10" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">
                          {index === 0 ? '今天' : index === 1 ? '明天' : 
                           new Date(day.date).toLocaleDateString("zh-TW", {
                             weekday: "long",
                             month: "short",
                             day: "numeric",
                           })}
                        </p>
                        <p className="text-sm text-gray-500">{day.weather}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-lg font-bold text-gray-900">
                        {day.maxTemp}°
                      </p>
                      <p className="text-sm text-gray-500">
                        {day.minTemp}°
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6">
                  <div className="pt-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">每小時預報</h3>
                    
                    {/* 桌面端顯示 */}
                    <div className="hidden md:block space-y-2">
                      {day.hourly.map((hour, hourIndex) => {
                        // 簡化降雨機率匹配邏輯
                        const hourTime = parseInt(hour.time.split(':')[0]);
                        const precipitationData = day.precipitations.find(p => {
                          const pStartHour = new Date(p.startTime).getHours();
                          const pEndHour = new Date(p.endTime).getHours();
                          return hourTime >= pStartHour && hourTime < pEndHour;
                        }) || day.precipitations[Math.floor(hourIndex / 3)]; // 備用匹配
                        
                        return (
                          <div
                            key={hourIndex}
                            className="flex justify-between items-center p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                          >
                            <span className="font-medium text-gray-900 w-16">{hour.time}</span>
                            <span className="font-bold text-lg text-gray-900 w-16 text-center">
                              {hour.temp}°
                            </span>
                            <span className="text-sm text-gray-600 w-24 text-center">
                              體感 {hour.apparentTemp}°
                            </span>
                            <span className="text-sm text-gray-600 w-20 text-center">
                              濕度 {hour.humidity}%
                            </span>
                            <div className="flex items-center space-x-2 w-28 justify-center">
                              {precipitationData ? (
                                <>
                                  <div className={`w-2 h-2 rounded-full ${
                                    Number(precipitationData.probability) > 70 ? 'bg-blue-500' :
                                    Number(precipitationData.probability) > 30 ? 'bg-yellow-500' : 'bg-gray-300'
                                  }`}></div>
                                  <span className="text-sm font-medium text-gray-900">
                                    {precipitationData.probability}%
                                  </span>
                                </>
                              ) : (
                                <span className="text-sm text-gray-400">--</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* 移動端顯示 */}
                    <div className="md:hidden space-y-3">
                      {day.hourly.map((hour, hourIndex) => {
                        // 簡化降雨機率匹配邏輯
                        const hourTime = parseInt(hour.time.split(':')[0]);
                        const precipitationData = day.precipitations.find(p => {
                          const pStartHour = new Date(p.startTime).getHours();
                          const pEndHour = new Date(p.endTime).getHours();
                          return hourTime >= pStartHour && hourTime < pEndHour;
                        }) || day.precipitations[Math.floor(hourIndex / 3)]; // 備用匹配
                        
                        return (
                          <div
                            key={hourIndex}
                            className="p-3 rounded-lg bg-gray-50"
                          >
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-medium text-gray-900">{hour.time}</span>
                              <div className="text-right">
                                <span className="font-bold text-xl text-gray-900">
                                  {hour.temp}°
                                </span>
                                <span className="text-sm text-gray-600 ml-2">
                                  體感 {hour.apparentTemp}°
                                </span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-sm text-gray-600">
                              <span>濕度 {hour.humidity}%</span>
                              {precipitationData && (
                                <div className="flex items-center space-x-1">
                                  <div className={`w-2 h-2 rounded-full ${
                                    Number(precipitationData.probability) > 70 ? 'bg-blue-500' :
                                    Number(precipitationData.probability) > 30 ? 'bg-yellow-500' : 'bg-gray-300'
                                  }`}></div>
                                  <span>降雨機率 {precipitationData.probability}%</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        ))}
      </div>
    </div>
  );
}
