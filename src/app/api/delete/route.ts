import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, deleteDoc } from "firebase/firestore";
import { NextRequest, NextResponse } from "next/server";

// 定義請求資料類型
interface DeleteData {
  id: string;
  town: string;
}

export async function DELETE(request: NextRequest) {
  try {
    const body: DeleteData = await request.json();

    if (!body.id || !body.town) {
      return NextResponse.json(
        { message: "缺少必要欄位：id, town" },
        { status: 400 }
      );
    }
    console.log(body.id, body.town);
    // 刪除 Firestore 中的資料
    const weatherRef = collection(db, "weather");
    const q = query(weatherRef, where("id", "==", body.id), where("town", "==", body.town));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return NextResponse.json(
        { message: "找不到符合的資料" },
        { status: 404 }
      );
    }

    // 刪除找到的所有資料
    const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);

    return NextResponse.json(
      { message: "資料刪除成功" },
      { status: 200 }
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