import { db } from "@/lib/firebase";
import { collection, query, where, addDoc, getDocs } from "firebase/firestore";
import { NextRequest, NextResponse } from "next/server";

// 定義請求資料類型
interface WeatherData {
  id: string;
  city: string;
  town: string;
}

export async function POST(request: NextRequest) {
  try {
    // 解析 JSON 資料
    const body: WeatherData = await request.json();
    
    // 驗證必要欄位
    if (!body.id || !body.city || !body.town) {
      return NextResponse.json(
        { message: "缺少必要欄位：id, city, town" },
        { status: 400 }
      );
    }

    // 檢查資料是否已存在
    const weatherRef = collection(db, "weather");
    const q = query(weatherRef,
      where("id", "==", body.id),
      where("city", "==", body.city),
      where("town", "==", body.town)
    );
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      return NextResponse.json(
        { message: "資料已存在" },
        { status: 409 }
      );
    }

    // 新增資料到 Firestore
    const docRef = await addDoc(collection(db, "weather"), {
      id: body.id,
      city: body.city,
      town: body.town,
      createdAt: new Date()
    });

    return NextResponse.json(
      { 
        message: "資料新增成功", 
        id: docRef.id 
      },
      { 
        status: 201,
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );

  } catch (error) {
    console.error("API 錯誤:", error);
    
    return NextResponse.json(
      { 
        message: "伺服器內部錯誤",
        error: error instanceof Error ? error.message : "未知錯誤"
      },
      { status: 500 }
    );
  }
}