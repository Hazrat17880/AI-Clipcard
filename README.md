first link paste hoga 
then validation hogi link k 
after validation continoue to creat where display all information 
then download the video and store the video info into the mongodb and store the actual video on the local storage ( storage/video)
after download load the video into the editor and then AI will analyze the video and customly create clips as they want
# Note: Ye initial implementation hai. Production mein URL ko download karne se pehle DNS/IP validation aur redirect revalidation zaroori hai, warna SSRF risk ho sakta hai. Extension bhi actual video format ke mutabiq FFprobe se determine karenge; har video MP4 nahi hoti.

filahl kle hum nay link ka qisa choor dia bcs k link k through complete video download nahi hoti humain permissiona leny party hain 
