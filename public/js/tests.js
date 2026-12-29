/* Practice tests, one question a line. Right answer first, then the wrong ones; the last part says why.
   V vocabulary · G grammar · R reading (uses the passage in the P line above it) · fields split by |
   L listening: question | right | wrong… | why | what is spoken
   D conversation: spoken question | English | right | wrong… | why | m:line / f:line
   K quick reply: spoken line | voice | right | wrong | wrong | why */
const TESTS=[{id:'1',t:'Test 1',s:'First steps',min:20,q:TEST}];
const addTest=(id,t,s,min,src)=>{let pass=0,n=0;TESTS.push({id,t,s,min,q:src.trim().split('\n').map(l=>{const f=l.split('|'),k=f.shift();if(k==='P'){pass=f[0];return 0}
 if(k==='V'||k==='G'||k==='R')return [{V:'Vocabulary',G:'Grammar',R:'Reading'}[k],f[0],f.slice(1,-1),f[f.length-1],k==='R'?pass:0];
 if(k==='L')return ['Listening',f[0],f.slice(1,-2),'You heard: '+f[f.length-1]+' '+f[f.length-2],0,f[f.length-1]];
 if(k==='D'){const c=f[f.length-1].split(' / ').map(x=>[x[0],x.slice(2)]);return ['Listening',f[1],f.slice(2,-2),f[f.length-2]+'<br><span lang="ja">'+c.map(x=>x[1]).join('<br>')+'</span>',0,'#t'+id+'-'+(++n),{n:f[0],c}]}
 return ['Listening','Choose the best reply.',f.slice(2,5),'You heard: '+f[0]+' '+f[5],0,f[0],{v:f[1]}]}).filter(Boolean)})};

addTest('2','Test 2','After lesson 5',20,`
V|<u>電車</u>で行きます。|でんしゃ|でんわ|じてんしゃ|くるま|電車 is でんしゃ, “train”. でんわ is 電話, “telephone”.
V|<u>何時</u>ですか。|なんじ|なにじ|いつ|なんし|Before 時, 何 is read なん.
V|<u>ひと</u>がいます。|人|入|八|大|人 is “person”. 入 means “enter” and leans the other way.
V|毎日、七時に（　）。|起きます|来週|昨日|時計|The sentence needs a verb: 起きます, “get up”.
V|家から駅まで（　）行きます。|歩いて|電話|会社|半|歩いて means “on foot”.
V|医者は（　）で働きます。|病院|銀行|駅|部屋|A doctor works in a hospital, 病院.
G|これは私（　）かばんです。|の|は|を|に|の joins the owner to the thing.
G|会社は九時（　）五時までです。|から|で|と|へ|から marks the start and まで the end.
G|私は友達（　）いっしょに映画館へ行きます。|と|を|も|か|と means “with” a person.
G|昨日、学校へ（　）。|行きませんでした|行きません|行きます|行きましょう|昨日 needs a past form.
G|あの人は（　）ですか。|だれ|どこ|いくら|何時|You’re asking about a person, so だれ.
G|（　）傘はいくらですか。|この|これ|ここ|どこ|傘 is a noun, so you need この before it.
P|私は田中です。銀行で働きます。毎朝、六時半に起きます。電車で銀行へ行きます。仕事は九時から五時までです。土曜日と日曜日は休みです。来週、家族と京都へ行きます。
R|How does Tanaka go to work?|By train|By bus|On foot|By car|電車で銀行へ行きます.
R|When does work finish?|5:00|9:00|6:30|7:00|九時から五時まで: from nine until five.
R|Who is Tanaka going to Kyoto with?|Family|Friends|People from work|Nobody|家族と京都へ行きます.
L|What time is it?|4:30|4:00|7:30|9:30|四時 is yoji and 半 is half past.|今、四時半です。
L|Where is the bank?|Next to the station|In front of the station|Next to the school|In front of the hospital|隣 means next to.|銀行は駅の隣です。
L|When does the speaker sleep?|11:00|10:00|12:00|1:00|十一時 is jūichiji.|毎日、十一時に寝ます。
D|女の人と男の人が話しています。男の人は明日、どこへ行きますか。|Where is the man going tomorrow?|To the hospital|To the office|To school|Nowhere|He says he isn’t going to the office, but to the hospital.|f:田中さん、明日、会社へ行きますか。 / m:いいえ、明日は病院へ行きます。
K|お名前は？|f|ラナです。|学生です。|二十歳です。|She asks your name.`);

addTest('3','Test 3','After lesson 10',20,`
V|<u>新しい</u>靴を買いました。|あたらしい|あらたしい|うれしい|やさしい|新しい is あたらしい, “new”.
V|机の<u>上</u>に本があります。|うえ|した|なか|まえ|上 is うえ, “on top”.
V|<u>みず</u>を飲みます。|水|氷|木|火|水 is みず. 氷, “ice”, has one extra stroke.
V|母の誕生日に花を（　）。|あげました|もらいました|借りました|食べました|You give flowers to your mother: あげました.
V|この部屋は（　）ですから、よく寝ます。|静か|有名|高い|上手|You sleep well because it’s quiet.
V|ミナさんは歌が（　）。とてもきれいです。|上手です|下手です|嫌いです|安いです|It sounds beautiful, so she’s good at it.
G|私は猫（　）好きです。|が|を|に|で|好き takes が.
G|この本は（　）です。|高くない|高いない|高じゃない|高くありない|い becomes くない.
G|ここは（　）町です。|きれいな|きれい|きれいの|きれく|きれい is a な-adjective.
G|父（　）時計をもらいました。|に|を|が|で|With もらいます, に marks who it came from.
G|部屋に犬が（　）。|います|あります|です|します|A dog is alive, so います.
G|もう昼ご飯を（　）か。|食べました|食べます|食べません|食べましょう|もう, “already”, goes with the past.
P|昨日は私の誕生日でした。友達のラナさんに本をもらいました。日本の料理の本です。晩ご飯は家で食べました。母の料理はとてもおいしかったです。明日、ラナさんに手紙を書きます。
R|What did the writer get from Rana?|A cookery book|A watch|Flowers|A letter|日本の料理の本です.
R|Where was dinner?|At home|At Rana’s house|In a restaurant|At school|晩ご飯は家で食べました.
R|What will the writer do tomorrow?|Write to Rana|Cook dinner|Buy a book|Meet Rana|ラナさんに手紙を書きます.
L|What is under the desk?|A cat|A dog|A bag|A box|机の下 is under the desk.|机の下に猫がいます。
L|What does the speaker say about the bread?|It isn’t very tasty|It’s very tasty|It’s expensive|It isn’t cheap|あまり with a negative means “not very”.|このパンはあまりおいしくないです。
L|What did the speaker borrow?|A dictionary|An umbrella|Money|A pen|辞書 is a dictionary, and 借りました is “borrowed”.|友達に辞書を借りました。
D|男の人と女の人が話しています。二人は何を食べますか。|What will they eat?|Fish|Meat|Bread|Eggs|She doesn’t like meat, so he suggests fish.|m:昼ご飯は肉を食べませんか。 / f:すみません、肉はちょっと。 / m:じゃ、魚を食べましょう。
K|いっしょに映画を見ませんか。|m|いいですね。見ましょう。|はい、見ました。|いいえ、映画です。|It’s an invitation, so accept with 〜ましょう.`);

addTest('4','Test 4','Verbs and requests',20,`
V|<u>食べて</u>ください。|たべて|のべて|しらべて|くらべて|食べて is たべて, from 食べます.
V|もう少し<u>大きい</u>声で話してください。|おおきい|だいきい|おおい|ちいさい|大きい is おおきい.
V|<u>やすみ</u>は日曜日です。|休み|体み|林み|作み|休 is a person beside a tree, resting.
V|寒いですから、窓を（　）ください。|閉めて|開けて|食べて|洗って|It’s cold, so close the window.
V|図書館で本を三（　）借りました。|冊|枚|人|本|Books are counted with 冊.
V|目が悪いですから、（　）をかけます。|眼鏡|帽子|靴|時計|眼鏡をかけます is “wear glasses”.
G|今、雨が（　）います。|降って|降り|降る|降った|〜ています is for something happening now.
G|ここで写真を（　）もいいですか。|撮って|撮り|撮る|撮ります|〜てもいいですか asks permission.
G|水が（　）です。|飲みたい|飲む|飲んで|飲みます|〜たいです says what you want to do.
G|日本は私の国（　）寒いです。|より|から|まで|ほど|より marks what you compare with.
G|朝ご飯を（　）、学校へ行きました。|食べて|食べた|食べる|食べます|The て form links two actions in order.
G|ここに車を（　）ください。|止めないで|止めなくて|止めない|止めません|〜ないでください means “please don’t”.
P|図書館のお知らせ。図書館は午前九時から午後七時までです。月曜日は休みです。本は二週間、借りることができます。中で食べ物を食べないでください。電話は外でお願いします。
R|When is the library closed?|On Mondays|On Sundays|Every evening at five|In the morning|月曜日は休みです.
R|How long can you keep a book?|Two weeks|Two days|One week|One month|二週間 is two weeks.
R|What must you do outside?|Use the phone|Read|Write|Rest|電話は外で: phone calls outside, please.
L|What is the speaker doing now?|Reading a newspaper|Reading a book|Writing a letter|Watching television|読んでいます is “am reading”.|今、新聞を読んでいます。
L|What does the speaker want?|To go to Japan|To buy a car|To work in Japan|To meet a friend|行きたいです is “want to go”.|来年、日本へ行きたいです。
L|What is the speaker asking you to do?|Speak slowly|Speak loudly|Write it down|Wait|ゆっくり means slowly.|すみません、ゆっくり話してください。
D|女の人と男の人が話しています。男の人は何で帰りますか。|How will the man get home?|By taxi|By train|By bus|On foot|The trains have stopped, so he takes a taxi.|f:もう十二時ですよ。電車がありますか。 / m:いいえ、もうありません。タクシーで帰ります。
K|ここに座ってもいいですか。|f|ええ、どうぞ。|はい、座りました。|いいえ、いすです。|She asks permission. どうぞ gives it.`);

addTest('5','Test 5','Close to the exam',20,`
V|<u>去年</u>、大学に入りました。|きょねん|らいねん|ことし|さくねん|去年 is きょねん, “last year”.
V|友達は<u>外国</u>に住んでいます。|がいこく|そとくに|がいごく|ちゅうごく|外国 is がいこく, “foreign country”.
V|<u>おとうさん</u>は会社員ですか。|お父さん|お母さん|お兄さん|お姉さん|父 is “father”.
V|荷物が重いですから、（　）ください。|手伝って|忘れて|休んで|習って|The bags are heavy, so ask for help: 手伝ってください.
V|昨日は一時間しか寝ませんでした。今日はとても（　）です。|眠い|甘い|若い|丸い|With one hour of sleep you’re sleepy, 眠い.
V|「行ってきます。」「（　）。」|いってらっしゃい|ただいま|おかえりなさい|いただきます|You say いってらっしゃい to someone who is leaving.
G|ご飯を（　）あとで、薬を飲みます。|食べた|食べる|食べて|食べない|Before あとで, use the past form.
G|寝る（　）、歯を磨きます。|前に|あとで|から|まで|前に after a dictionary form means “before doing”.
G|私の部屋は広くて（　）。|明るいです|明るいくて|明るくて|明るいな|広くて joins two descriptions. The last one ends in です.
G|日曜日はテレビを見たり、本を（　）します。|読んだり|読みたり|読むたり|読んで|〜たり〜たりします lists some of the things you do.
G|クラスで田中さんが（　）背が高いです。|一番|もっと|あまり|より|一番 is “the most”.
G|どうして来ませんでしたか。……熱がありました（　）。|から|まで|より|けど|から gives the reason.
P|ミナさんへ。日曜日の昼、うちでパーティーをします。二時に駅の前へ来てください。私が車で行きます。飲み物はありますから、お菓子を持って来てください。来られないときは、土曜日までに電話してください。ラナ
R|Where should Mina go at two?|In front of the station|To Rana’s house|To a sweet shop|To Rana’s car park|二時に駅の前へ来てください.
R|What should Mina bring?|Sweets|Drinks|Nothing|A present|飲み物はあります, so お菓子 is what she needs to bring.
R|What should Mina do if she can’t come?|Phone by Saturday|Phone on Sunday|Write a letter|Go by train|土曜日までに電話してください.
L|How many people are in the speaker’s family?|Five|Four|Three|Six|五人 is five people.|私の家族は五人です。
L|Which season does the speaker like best?|Spring|Summer|Autumn|Winter|春 is spring, and 一番好き is “like best”.|季節の中で春が一番好きです。
L|What must the listener not do?|Take photos|Eat|Talk|Sit down|撮らないでください is “please don’t take”.|ここで写真を撮らないでください。
D|男の人と女の人が話しています。女の人は誕生日に何がほしいですか。|What does the woman want for her birthday?|A bag|A watch|Shoes|A book|She already has a watch, so she wants a bag.|m:誕生日に何がほしいですか。時計はどうですか。 / f:時計はもうあります。新しいかばんがほしいです。
K|お久しぶりです。お元気ですか。|m|はい、元気です。|はい、どうぞ。|いいえ、初めてです。|He asks how you are after a long time.`);

addTest('mock','Full mock exam','The length of the real N5',90,`
V|<u>山</u>に登りました。|やま|かわ|うみ|もり|山 is やま, “mountain”.
V|<u>九月</u>に日本へ行きます。|くがつ|きゅうがつ|くげつ|きゅうげつ|September is くがつ.
V|<u>東</u>の空が明るいです。|ひがし|にし|きた|みなみ|東 is ひがし, “east”.
V|ペンは<u>百円</u>です。|ひゃくえん|びゃくえん|はくえん|せんえん|百 on its own is ひゃく.
V|<u>先月</u>、引っ越しました。|せんげつ|せんがつ|さきつき|こんげつ|先月 is せんげつ, “last month”.
V|あの<u>白い</u>建物は学校です。|しろい|くろい|あかい|あおい|白い is しろい, “white”.
V|<u>四人</u>で行きます。|よにん|よんにん|しにん|よっにん|Four people is よにん.
V|まっすぐ行って、<u>みぎ</u>に曲がってください。|右|左|石|有|右 is “right”. 左, “left”, has 工 inside.
V|<u>ちち</u>は六十歳です。|父|母|交|文|父 is “father”.
V|<u>かいしゃ</u>まで一時間です。|会社|社会|会仕|公社|会社 is “company”. 社会 is “society”.
V|<u>てがみ</u>を書きます。|手紙|毛紙|手氏|手糸|手 is “hand” and 紙 is “paper”.
V|コーヒーに（　）を入れます。|砂糖|辞書|新聞|切手|You put sugar in coffee.
V|切手を五（　）ください。|枚|冊|台|匹|Flat, thin things are counted with 枚.
V|暗いですから、電気を（　）ください。|つけて|消して|閉めて|止めて|It’s dark, so turn the light on: つけて.
V|頭が（　）ですから、薬を飲みます。|痛い|広い|早い|甘い|頭が痛い is “have a headache”.
V|シャワーを（　）から、寝ます。|浴びて|着て|履いて|入って|You take a shower with 浴びます.
V|この川は（　）ですから、泳がないでください。|危ない|面白い|新しい|安い|You shouldn’t swim because it’s dangerous.
V|<u>この料理はまずいです。</u> Which means the same?|この料理はおいしくないです。|この料理は安くないです。|この料理は辛くないです。|この料理は古くないです。|まずい means “not tasty”.
V|<u>姉は英語の教師です。</u> Which means the same?|姉は英語の先生です。|姉は英語の学生です。|姉は英語が嫌いです。|姉は英語が下手です。|教師 and 先生 are both “teacher”.
V|<u>おととい、映画を見ました。</u> Which means the same?|二日前に映画を見ました。|昨日、映画を見ました。|二年前に映画を見ました。|先週、映画を見ました。|おととい is the day before yesterday.
V|<u>この部屋は狭いです。</u> Which means the same?|この部屋は広くないです。|この部屋は暗くないです。|この部屋は高くないです。|この部屋は古くないです。|狭い is “small, narrow”, the opposite of 広い.
G|駅（　）友達に会いました。|で|に|を|へ|で marks where something happens.
G|橋（　）渡って、左に曲がります。|を|に|で|が|You cross over something with を.
G|この電車は東京（　）止まりません。|に|を|が|と|止まります takes に for the place.
G|私は日本語（　）英語を話します。|と|へ|まで|に|と means “and” between nouns.
G|だれ（　）窓を開けましたか。|が|は|を|に|A question word as the subject takes が.
G|朝から何（　）食べていません。|も|が|を|か|何も with a negative is “nothing”.
G|昨日のテストは（　）。|難しかったです|難しいでした|難しいです|難しくです|The past of an い-adjective is 〜かったです.
G|この町は（　）です。|静かで、きれい|静かくて、きれい|静かと、きれい|静かな、きれい|な-adjectives join with で.
G|ペンを（　）ください。|貸して|貸し|貸す|貸した|〜てください makes a request.
G|父は今、部屋で（　）います。|寝て|寝|寝る|寝た|〜ています is for now.
G|もっと日本語が（　）なりたいです。|上手に|上手な|上手で|上手だ|な-adjectives take に before なります.
G|食事の（　）、手を洗います。|前に|前で|前を|前が|After a noun, use の前に.
G|日本へ行った（　）があります。|こと|もの|とき|ところ|〜たことがあります is for experience.
G|「明日、パーティーに来ますか。」「はい、（　）。」|行きます|来ます|来ました|行きました|From your side you go, so 行きます.
G|私は ＿＿ ＿＿ ★ ＿＿ が好きです。|聞く|音楽|を|の|私は 音楽 を 聞く の が好きです. The ★ is third: 聞く.
G|あそこで ＿＿ ＿＿ ★ ＿＿ だれですか。|人|本を|読んでいる|は|あそこで 本を 読んでいる 人 は だれですか. The ★ is third: 人.
G|この店の ＿＿ ＿＿ ★ ＿＿ です。|安くて|は|パン|おいしい|この店の パン は 安くて おいしい です. The ★ is third: 安くて.
P|私の町は小さいですが、とてもきれいです。大きい公園があります。春は花がたくさん咲きます。私は毎週日曜日の朝、公園を走ります。公園の前にパン屋がありますから、走ったあとで、パンを買って帰ります。
R|What does the writer do on Sunday mornings?|Runs in the park|Works in a bakery|Sleeps late|Looks at flowers|日曜日の朝、公園を走ります.
R|When does the writer buy bread?|After running|Before running|On Saturdays|In the evening|走ったあとで means “after running”.
P|田中さんへ。明日の会議は十時からでしたが、午後二時からになりました。場所は三階の部屋です。今日、私は出かけますから、質問があるときはメールを送ってください。山本
R|When is the meeting now?|2:00 in the afternoon|10:00 in the morning|12:00|3:00 in the afternoon|午後二時からになりました: it was changed to 2 p.m.
R|How should Tanaka ask a question?|By email|By phone|In room 3|In a letter|メールを送ってください.
P|水泳教室のお知らせ。子ども（六歳から十二歳）は土曜日の十時から十一時まで、一か月三千円です。大人は水曜日の午後七時から八時まで、一か月五千円です。タオルと帽子を持って来てください。
R|Rana is 25 and wants to join. When should she come?|Wednesday at 7 p.m.|Saturday at 10 a.m.|Wednesday at 10 a.m.|Saturday at 7 p.m.|Rana is an adult, 大人, so 水曜日の午後七時.
D|男の人と女の人が話しています。女の人は何時の電車に乗りますか。|Which train will the woman take?|3:15|3:00|3:30|4:15|She just missed the three o’clock train, so the next one is 3:15.|f:三時の電車はもう行きましたか。 / m:はい。次は三時十五分です。 / f:じゃ、それに乗ります。
D|女の人と男の人が話しています。男の人は何を買いますか。|What will the man buy?|Eggs and milk|Eggs and bread|Milk only|Bread and milk|There’s still bread at home.|f:卵と牛乳を買ってください。 / m:はい。パンは？ / f:パンはまだありますから、いりません。
D|先生が話しています。学生は明日、何を持って来ますか。|What should the students bring tomorrow?|A dictionary|A lunch box|A pencil|A camera|昼ご飯 is not needed, because the lesson ends at twelve.|f:明日は十二時に終わりますから、昼ご飯はいりません。辞書を持って来てください。
D|男の人と女の人が話しています。二人はどこで会いますか。|Where will they meet?|In front of the bookshop|At the station|In the cinema|At the café|The station is crowded, so they choose the bookshop.|m:駅で会いましょうか。 / f:駅は人が多いですから、本屋の前はどうですか。 / m:いいですね。
D|女の人が話しています。女の人の部屋はどれですか。|What is the woman’s room like?|Small and bright|Large and bright|Small and dark|Large and dark|狭い is small, and 明るい is bright.|f:私の部屋は狭いですが、窓が大きいですから、とても明るいです。
D|男の人と女の人が話しています。女の人の妹はどの人ですか。|Which person is the woman’s sister?|The one with the red hat|The one with the white hat|The one with glasses|The one sitting down|赤い帽子 is a red hat.|m:妹さんはあの白い帽子の人ですか。 / f:いいえ、赤い帽子の人です。
D|女の人と男の人が話しています。男の人は昨日、何をしましたか。|What did the man do yesterday?|Stayed at home and cleaned|Went to the sea|Went shopping|Worked|It rained, so he cleaned the house.|f:昨日、海へ行きましたか。 / m:いいえ、雨でしたから、家で掃除をしました。
D|男の人と女の人が話しています。女の人はどのくらい日本語を勉強しましたか。|How long has the woman studied Japanese?|Six months|One year|Two years|Six weeks|半年 is half a year.|m:日本語が上手ですね。一年勉強しましたか。 / f:いいえ、まだ半年です。
D|女の人と男の人が話しています。男の人はこれから何をしますか。|What will the man do first?|Telephone|Eat lunch|Go home|Write a report|He’ll phone first and eat afterwards.|f:昼ご飯に行きませんか。 / m:先に電話をかけますから、ちょっと待ってください。
D|男の人と女の人が話しています。かばんはいくらですか。|How much is the bag?|2,500 yen|3,500 yen|3,000 yen|1,500 yen|The large one is 3,500, but he asks about the small one.|m:この大きいかばんはいくらですか。 / f:三千五百円です。小さいのは二千五百円です。 / m:じゃ、小さいのをください。
D|女の人が話しています。病院の休みはいつですか。|When is the hospital closed?|Wednesday and Sunday|Saturday and Sunday|Wednesday only|Sunday only|水曜日と日曜日は休みです.|f:病院は九時から六時までです。水曜日と日曜日は休みです。土曜日は十二時までです。
D|男の人と女の人が話しています。女の人は何を飲みますか。|What will the woman drink?|Hot tea|Cold tea|Coffee|Water|She doesn’t like coffee, and she wants something warm.|m:コーヒーを飲みますか。 / f:コーヒーはちょっと。温かいお茶をお願いします。
K|どこから来ましたか。|m|インドから来ました。|電車で来ました。|昨日来ました。|どこから asks where from.
K|すみません、今何時ですか。|f|三時半です。|三百円です。|三人です。|何時 asks the time.
K|お子さんは何歳ですか。|m|五歳です。|五つください。|五人です。|何歳 asks how old.
K|窓を開けましょうか。|f|はい、お願いします。|はい、開けました。|いいえ、窓です。|〜ましょうか offers to help.
K|日本の食べ物で何が一番好きですか。|m|すしが好きです。|すしを食べました。|すしは高いです。|何が一番好き asks for your favourite.
K|昨日、どうして休みましたか。|f|熱がありましたから。|明日、休みます。|電車で帰りました。|どうして asks for a reason.
K|ただいま。|m|おかえりなさい。|いってらっしゃい。|ごちそうさま。|ただいま is what you say when you get home.
K|この辞書を使ってもいいですか。|f|ええ、いいですよ。|はい、使いました。|いいえ、辞書です。|It asks for permission.
K|夏休みはどうでしたか。|m|楽しかったです。|楽しいです。|八月です。|どうでしたか asks about the past.
K|駅までどのくらいかかりますか。|f|十分ぐらいです。|十時です。|バスです。|どのくらいかかりますか asks how long it takes.
K|もう宿題をしましたか。|m|いいえ、まだです。|いいえ、しましょう。|はい、します。|もう asks if it’s done. まだです is “not yet”.
K|すみません、この近くに銀行がありますか。|f|はい、あの角にありますよ。|はい、お金があります。|いいえ、銀行です。|It asks if there’s a bank nearby.`);
