//------Firebaseを使用するための設定------//
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, doc, deleteDoc, query, where } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js"
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-analytics.js";
const firebaseConfig = {
    apiKey: "AIzaSyBhEb9DUIHuDzs0uDuX8hwRaoWlzZLG-ZY",
    authDomain: "todoapp-1a3f5.firebaseapp.com",
    projectId: "todoapp-1a3f5",
    storageBucket: "todoapp-1a3f5.firebasestorage.app",
    messagingSenderId: "1001715032651",
    appId: "1:1001715032651:web:3c9c115eaabeebf5aaa3ce",
    measurementId: "G-G1T48XV2RR"
};
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);


//------ログイン中のユーザー情報を保持する変数------//
let currentUser = null;


//------todoを追加する処理------//
//HTMLの要素を取得
const TextInput = document.getElementById("textinput");
const AddBtn = document.getElementById("addbtn");
const TodoList = document.getElementById("todolist");

//todoを追加する処理(AddBtnのクリックイベント)
AddBtn.addEventListener("click", async () => {
    const TEXTINPUT = TextInput.value;

    //入力チェック
    if (TEXTINPUT === "") {
        alert("文字を入力してください");
        return;
    }

    //todoを追加する処理(Firebaseに保存)
    try {
        await addDoc(collection(db, "todos"), {

            //todoの内容とログイン中のユーザーのuidを保存
            task: TEXTINPUT,
            uid: currentUser.uid,
        });

        //todoを追加した後、入力欄を空にして、最新のtodoを取得
        TextInput.value = "";
        await fetchTodos();
    } catch (error) {
        console.error("Error adding document: ", error);
        alert("保存に失敗しました");
    }
});



//------todoを取得(更新)する処理------//
const fetchTodos = async () => {
    try {
        //todoを表示する要素を空にして、アラートも空にする
        TodoList.innerHTML = "";
        document.getElementById("alert").textContent = "";

        //ログイン中のユーザーのuidを使って、todosコレクションから該当するドキュメントを取得
        const querySnapshot = await getDocs(query(collection(db, "todos"), where("uid", "==", currentUser.uid)));

        //todoがない場合の処理
        if (querySnapshot.empty) {
            document.getElementById("alert").textContent = "タスクがありません";
            return;
        }

        //todoがある場合の処理
        querySnapshot.forEach((item) => {
            //ドキュメントのデータとidを取得
            const data = item.data();
            const id = item.id;

            //todoを表示する要素を作成
            const div = document.createElement("div");
            const deleteBtn = document.createElement("button");

            //todoの内容と削除ボタンを一覧に表示
            div.textContent = data.task;
            deleteBtn.textContent = "×";
            div.appendChild(deleteBtn);
            TodoList.appendChild(div);

            //削除ボタンのクリックイベント
            deleteBtn.addEventListener("click", (e) => {
                e.stopPropagation(); // 親要素へのクリック伝播を防ぐ
                deleteTodo(id);
            });
        });
    } catch (error) {
        console.error("Error fetching documents: ", error);
        alert("データの取得に失敗しました");
    }
};



//------todoを削除する処理------//
//削除ボタンのクリックイベントで呼び出される関数
const deleteTodo = async (id) => {
    try {

        //指定されたidのドキュメントを削除
        await deleteDoc(doc(db, "todos", id));

        //削除後、最新のtodoを取得
        await fetchTodos();
    } catch (error) {
        console.error("削除に失敗しました: ", error);
        alert("削除に失敗しました");
    }
};



//------ログイン機能------//
//ログインボタンのクリックイベント
document.getElementById("loginBtn").addEventListener("click", async () => {
    //HTMLの要素を取得
    const loginID = document.getElementById("loginId").value.trim();
    const loginPSW = document.getElementById("loginPsw").value;
    const loginTEXT = document.getElementById("loginText");

    //入力チェック
    if (loginID === '' || loginPSW === '') {
        loginTEXT.textContent = "値を入力してください";
        return;
    }
    //ログインIDをメールアドレス形式に変換
    const loginEmail = loginID + "@example.com";

    //ログイン
    try {
        loginTEXT.textContent = "ログイン中";
        const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPSW);
        document.getElementById("loginPsw").value = "";

        //ログイン中のユーザー情報を変数に代入
        const user = userCredential.user;
        loginTEXT.textContent = '';
    } catch (error) {
        loginTEXT.textContent = 'ログインに失敗しました'
    }
});


//------Googleログイン機能------//
const provider = new GoogleAuthProvider();

document.getElementById("googleBtn").addEventListener("click", async () => {
    try {
        await signInWithPopup(auth, provider);
    } catch (error) {
        console.error("Googleログインエラー:", error);
    }
});



//------アカウント作成機能------//
//アカウント作成ボタンのクリックイベント
document.getElementById("createBtn2").addEventListener("click", async () => {
    //HTMLの要素を取得
    const createID = document.getElementById("createId").value.trim();
    const createPSW = document.getElementById("createPsw").value;
    const createTEXT = document.getElementById("createText");

    //入力チェック
    if (createID === '' || createPSW === '') {
        createTEXT.textContent = "値を入力してください";
        return;
    }
    if (!/[a-zA-Z]/.test(createPSW) || !/[0-9]/.test(createPSW)) {
        createTEXT.textContent = "パスワードは英字と数字を両方使ってください";
        return;
    }

    //パスワードの長さチェック
    if (createPSW.length < 8) {
        createTEXT.textContent = "パスワードは8文字以上にしてください";
        return;
    }

    //アカウント作成IDをメールアドレス形式に変換
    const createEmail = createID + "@example.com";

    //アカウント作成
    try {
        createTEXT.textContent = "アカウントを作成中";
        await createUserWithEmailAndPassword(auth, createEmail, createPSW);
        document.getElementById("createPsw").value = "";

        //アカウント作成後、ログインページに戻す
        document.getElementById("createpage").classList.add('hidden');
        document.getElementById("loginpage").classList.add('hidden');
        createTEXT.textContent = '';
    } catch (error) {
        console.error("アカウント作成エラー:", error);
        if (error.code === 'auth/email-already-in-use') {
            //既に使われているIDの場合の処理
            createTEXT.textContent = 'このIDは既に使われています';
        } else {
            createTEXT.textContent = 'アカウント作成に失敗しました';
        }
    }
});



//------ログアウト機能------//
//ログアウトボタンのクリックイベント
document.getElementById("logoutBtn").addEventListener("click", async () => {
    //ログアウト処理
    try {
        await signOut(auth);
    } catch (error) {
        console.error("ログアウトエラー:", error);
    }
});



//------ログイン状態の監視------//
//ログイン状態が変化したときに呼び出される関数
onAuthStateChanged(auth, async (user) => {
    if (user) {

        //ログイン中の処理(ユーザー情報を変数に代入)
        currentUser = user;
        //ページの表示を切り替え
        document.getElementById("loginpage").classList.add('hidden');
        document.getElementById("mainpage").classList.remove('hidden');
        document.getElementById("logoutBtn").classList.remove('hidden');
        await fetchTodos();
    } else {

        //ログアウト中の処理
        currentUser = null;
        TodoList.innerHTML = "";
        document.getElementById("loginId").value = "";
        document.getElementById("loginPsw").value = "";
        document.getElementById("createId").value = "";
        document.getElementById("createPsw").value = "";
        TextInput.value = "";
        //ページの表示を切り替え
        document.getElementById("loginpage").classList.remove('hidden');
        document.getElementById("mainpage").classList.add('hidden');
        document.getElementById("logoutBtn").classList.add('hidden');
    }
});



//------ページの表示切り替え------//
//アカウント作成ページに切り替える
document.getElementById("createBtn").addEventListener("click", () => {
    document.getElementById("loginpage").classList.add('hidden');
    document.getElementById("createpage").classList.remove('hidden');

});
//ログインページに切り替える
document.getElementById("backBtn").addEventListener("click", () => {
    document.getElementById("createpage").classList.add('hidden');
    document.getElementById("loginpage").classList.remove('hidden');
});

