import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Id parameter is required" }, { status: 400 });
    }

    const weatherRef = collection(db, "weather");
    
    // 嘗試不同的查詢策略
    const searchIds = [id].filter(Boolean);

    let snapshot;
    for (const searchId of searchIds) {
      const q = query(weatherRef, where("id", "==", searchId));
      snapshot = await getDocs(q);
      if (!snapshot.empty) break;
    }

    const results = snapshot?.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        city: data.city,
        town: data.town,
        createdAt: data.createdAt,
      };
    }) || [];
    console.log(results, "<-- 搜尋結果");
    return NextResponse.json({ data: results });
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