import gc

import cv2, os, json, numpy as np, uuid
from insightface.app import FaceAnalysis # type: ignore
from sklearn.metrics.pairwise import cosine_similarity # type: ignore
import tkinter as tk
from tkinter import simpledialog
from PIL import Image, ImageTk

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

FACES_DIR = os.path.join(BASE_DIR, "faces")
BIGDATA = os.path.join(BASE_DIR, "bigdata.json")
FACE_DB = os.path.join(BASE_DIR, "face_db.npz")
USER_DB = os.path.join(BASE_DIR, "db.json")

THRESHOLD=0.48
FLIP_CAMERA=True

app=FaceAnalysis(providers=['CPUExecutionProvider'])
app.prepare(ctx_id=0)

if os.path.exists(BIGDATA):
    students=json.load(open(BIGDATA))
else:
    print(f"Warning: '{BIGDATA}' not found. Running without college student lookup.")
    students={}

database={}
userdb={}
trained_files=set()

# ================= LOAD DBS =================

if os.path.exists(FACE_DB):
    d=np.load(FACE_DB,allow_pickle=True)
    for i,k in enumerate(d["keys"]):
        database[k]={"embedding":d["embs"][i]}
    trained_files=set(d["files"])

if os.path.exists(USER_DB):
    userdb=json.load(open(USER_DB))

# ================= SAVE =================

def save_all():
    np.savez(FACE_DB,
        keys=np.array(list(database.keys())),
        embs=np.array([v["embedding"] for v in database.values()]),
        files=np.array(list(trained_files))
    )
    json.dump(userdb,open(USER_DB,"w"),indent=2)

# ================= AUGMENT =================

# def augment(img):
#     out=[img,cv2.flip(img,1)]
#     for a in [-7,7]:
#         M=cv2.getRotationMatrix2D((img.shape[1]/2,img.shape[0]/2),a,1)
#         out.append(cv2.warpAffine(img,M,(img.shape[1],img.shape[0])))
#     return out

# # ================= TRAIN NEW FOLDER IMAGES =================

# files=[f for f in os.listdir(FACES_DIR) if f.lower().endswith(".jpg")]
# total=len(files)
# count=0

# print(f"\nTraining {total} images...\n")

# for file in files:
#     count+=1

#     if file in trained_files:
#         print(f"[{count}/{total}] skipped (already trained): {file}")
#         continue

#     key=os.path.splitext(file)[0]
#     path=os.path.join(FACES_DIR,file)
#     img=cv2.imread(path)

#     if img is None:
#         print(f"[{count}/{total}] failed load: {file}")
#         continue

#     print(f"[{count}/{total}] processing: {file}")

#     embs=[]
#     for im in augment(img):
#         f=app.get(im)
#         if f:
#             embs.append(f[0].embedding)

#     if not embs:
#         print("   ❌ no face detected")
#         continue

#     uid=key if key in students else str(uuid.uuid4())[:8]

#     database[uid]={"embedding":np.mean(embs,axis=0)}

#     if uid in students:
#         userdb[uid]=students[uid]
#         userdb[uid]["type"]="college"
#     else:
#         userdb[uid]={"internal_id":uid,"type":"manual","fullName":uid}

#     trained_files.add(file)

#     print("   ✅ trained")


# save_all()
# ================= SAFE TRAINING =================

os.makedirs(FACES_DIR, exist_ok=True)

files=[f for f in os.listdir(FACES_DIR) if f.lower().endswith(".jpg")]
total=len(files)
count=0

print(f"\nTraining {total} images from '{FACES_DIR}'...\n")

for file in files:
    count+=1

    if file in trained_files:
        print(f"[{count}/{total}] skipped: {file}")
        continue

    print(f"[{count}/{total}] processing: {file}")

    path=os.path.join(FACES_DIR,file)
    img=cv2.imread(path)

    if img is None:
        print("   ❌ load failed")
        continue

    # resize = less RAM
    img=cv2.resize(img,(640,480))

    faces=app.get(img)

    if not faces:
        print("   ❌ no face")
        continue

    emb=faces[0].embedding
    uid=os.path.splitext(file)[0]

    database[uid]={"embedding":emb}

    if uid in students:
        userdb[uid]=students[uid]
        userdb[uid]["type"]="college"
    else:
        userdb[uid]={"internal_id":uid,"type":"manual","fullName":uid}

    trained_files.add(file)

    save_all()

    del img,faces,emb
    gc.collect()

    print("   ✅ saved")

print("\nTraining finished.\n")
save_all()

# ================= RECOGNITION =================

def recognize(e):
    best=None;score=0
    for k,v in database.items():
        s=cosine_similarity([e],[v["embedding"]])[0][0]
        if s>score:
            score=s;best=k
    if score>THRESHOLD: return best,score
    return None,score

# ================= GUI =================

cap=cv2.VideoCapture(2)
root=tk.Tk()
root.title("Face Registry")

panel=tk.Label(root)
panel.pack()

status=tk.StringVar(value="Ready")
tk.Label(root,textvariable=status).pack()

current_emb=None
current_uid=None

# ================= LEARN UNKNOWN =================

def learn_face():
    global current_emb,current_uid

    if current_emb is None:
        status.set("No face")
        return

    if current_uid:
        database[current_uid]["embedding"]=(database[current_uid]["embedding"]+current_emb)/2
        save_all()
        status.set("Updated "+userdb[current_uid].get("fullName",""))
        return

    ans=simpledialog.askstring("Type","College student? (y/n)")

    uid=str(uuid.uuid4())[:8]
    profile={}

    if ans=="y":
        enroll=simpledialog.askstring("Enroll","Enrollment:")
        if enroll not in students:
            status.set("Not found")
            return
        profile=dict(students[enroll])
        profile["type"]="college"
        uid=enroll

    else:
        profile["type"]="manual"
        profile["fullName"]=simpledialog.askstring("Name","Name:")
        profile["role"]=simpledialog.askstring("Role","Role:")
        profile["phone"]=simpledialog.askstring("Phone","Phone:")
        profile["notes"]=simpledialog.askstring("Notes","Notes:")

    profile["internal_id"]=uid

    database[uid]={"embedding":current_emb}
    userdb[uid]=profile

    save_all()
    status.set("Saved "+profile.get("fullName",""))

def toggle_flip():
    global FLIP_CAMERA
    FLIP_CAMERA=not FLIP_CAMERA

tk.Button(root,text="Learn Face",command=learn_face,width=25).pack()
tk.Button(root,text="Toggle Mirror",command=toggle_flip,width=25).pack()
tk.Button(root,text="Exit",command=root.quit,width=25).pack()

# ================= CAMERA LOOP =================

def loop():
    global current_emb,current_uid

    ret,frame=cap.read()
    if not ret:return

    if FLIP_CAMERA: frame=cv2.flip(frame,1)

    faces=app.get(frame)
    current_uid=None

    for f in faces:
        box=f.bbox.astype(int)
        emb=f.embedding

        uid,score=recognize(emb)

        current_emb=emb

        if uid:
            current_uid=uid
            # Some embeddings may exist without a corresponding user profile.
            profile = userdb.get(uid, {})
            name = profile.get("fullName", str(uid))
            cv2.rectangle(frame,(box[0],box[1]),(box[2],box[3]),(0,255,0),2)
            cv2.putText(frame,name,(box[0],box[1]-10),
                cv2.FONT_HERSHEY_SIMPLEX,0.6,(0,255,0),2)
        else:
            cv2.rectangle(frame,(box[0],box[1]),(box[2],box[3]),(0,0,255),2)
            cv2.putText(frame,"Unknown",(box[0],box[1]-10),
                cv2.FONT_HERSHEY_SIMPLEX,0.6,(0,0,255),2)

    img=ImageTk.PhotoImage(Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB)))
    panel.imgtk=img
    panel.configure(image=img)

    root.after(10,loop)


def quit_app(event=None):
    """Quit the GUI + release camera. Bound to the 'q' key."""
    try:
        cap.release()
    except Exception:
        pass
    root.quit()
    root.destroy()


# Press 'q' to quit
root.bind("q", quit_app)
root.bind("Q", quit_app)

loop()
root.mainloop()
cap.release()
