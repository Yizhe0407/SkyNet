"use client"

import { 
    Sun, 
    CloudSun, 
    Cloud, 
    Zap, 
    CloudRain, 
    Snowflake, 
    Haze, 
    Wind 
} from 'lucide-react';

interface WeatherIconProps {
    code: string;
    className?: string;
}

export default function WeatherIcon({ code, className }: WeatherIconProps) {
    const weatherCode = parseInt(code);
    
    // 預設圖標
    let IconComponent = Cloud;
    let iconColor = "text-gray-500";

    if (weatherCode >= 1 && weatherCode <= 2) { // 晴
        IconComponent = Sun;
        iconColor = "text-yellow-500";
    } else if (weatherCode >= 3 && weatherCode <= 4) { // 多雲
        IconComponent = CloudSun;
        iconColor = "text-yellow-400";
    } else if (weatherCode >= 5 && weatherCode <= 7) { // 陰
        IconComponent = Cloud;
        iconColor = "text-gray-500";
    } else if (weatherCode >= 15 && weatherCode <= 18) { // 雷雨
        IconComponent = Zap;
        iconColor = "text-purple-500";
    } else if ((weatherCode >= 8 && weatherCode <= 14) || (weatherCode >= 19 && weatherCode <= 22)) { // 雨
        IconComponent = CloudRain;
        iconColor = "text-blue-500";
    } else if (weatherCode === 23 || (weatherCode >= 41 && weatherCode <= 42)) { // 雪
        IconComponent = Snowflake;
        iconColor = "text-cyan-400";
    } else if (weatherCode >= 24 && weatherCode <= 28) { // 霧
        IconComponent = Haze;
        iconColor = "text-gray-400";
    } else if (weatherCode >= 29 && weatherCode <= 39) { // 沙塵
        IconComponent = Wind;
        iconColor = "text-orange-400";
    }

    return (
        <IconComponent 
            className={`w-8 h-8 ${iconColor} ${className}`} 
        />
    );
}
