/* Zoomee — built-in vocabulary content (original, A2–B1).
   Each row:  word | part of speech | IPA | Vietnamese | simple English definition | example |
              collocations (;) | synonyms (;) | word forms | CEFR level
   To add a word: add one line to the right topic. To add a topic: copy a topic block.
   The example sentence should contain the headword (regular endings such as -s/-ed/-ing are fine). */
const ZOOMEE_VOCAB = { topics: [
{ id:'education', name:'Education', vi:'Giáo dục', code:'ED', desc:'School life, study and exams.',
  passage:{ title:'Exam week', text:'Mai is a student at a big school. She has an exam next week, so she revises her notes every evening. After she finishes her homework, she reads for an hour. Her teacher says that practice is the best way to gain knowledge.',
    qs:[['revises',['studies something again','throws something away','forgets something'],0],['exam',['a test of what you know','a school holiday','a type of book'],0],['knowledge',['what you know about things','a school room','a kind of homework'],0]] },
  rows:`teacher|noun|ˈtiːtʃə|giáo viên|a person who helps students learn|Our teacher gives us homework every day.|English teacher;teacher training|instructor|teach (v), teaching (n)|A2
homework|noun|ˈhəʊmwɜːk|bài tập về nhà|school work that students do at home|I do my homework after dinner.|do homework;finish homework|assignment||A2
exam|noun|ɪɡˈzæm|kỳ thi|a test of what you know|She is nervous about the exam tomorrow.|pass an exam;take an exam|test|examine (v), examination (n)|A2
lesson|noun|ˈlesn|bài học|a period of time when you learn something|The lesson starts at eight o'clock.|English lesson;attend a lesson|class||A2
subject|noun|ˈsʌbdʒɪkt|môn học|an area of study at school|Maths is my favourite subject.|school subject;favourite subject|||A2
timetable|noun|ˈtaɪmteɪbl|thời khóa biểu|a list of lessons and their times|Check the timetable to see when the class begins.|school timetable;class timetable|schedule||A2
mistake|noun|mɪˈsteɪk|lỗi sai|something that is not correct|I made a mistake in the last question.|make a mistake;spelling mistake|error|mistaken (adj)|A2
primary school|noun|ˈpraɪməri skuːl|trường tiểu học|a school for children from about 6 to 11|My sister is still in primary school.|go to primary school;primary school teacher|elementary school||A2
degree|noun|dɪˈɡriː|bằng đại học|a qualification from a university|He has a degree in engineering.|get a degree;university degree|qualification||B1
graduate|verb|ˈɡrædʒueɪt|tốt nghiệp|to finish your studies at a university|She will graduate next June.|graduate from university||graduation (n)|B1
revise|verb|rɪˈvaɪz|ôn tập|to study again before an exam|I revise my notes every weekend.|revise for an exam;revise notes|review|revision (n)|B1
scholarship|noun|ˈskɒləʃɪp|học bổng|money given to a student to pay for study|He won a scholarship to study abroad.|win a scholarship;apply for a scholarship|grant||B1
attend|verb|əˈtend|tham dự, đi học|to go to a class or an event|Students must attend all lessons.|attend a class;attend a meeting|go to|attendance (n)|B1
knowledge|noun|ˈnɒlɪdʒ|kiến thức|what you know about something|Reading books increases your knowledge.|general knowledge;gain knowledge||know (v)|B1
discuss|verb|dɪˈskʌs|thảo luận|to talk about something with other people|We discuss the story in class.|discuss a problem;discuss a topic|talk about|discussion (n)|B1` },
{ id:'environment', name:'Environment', vi:'Môi trường', code:'EN', desc:'Nature, pollution and protecting the planet.',
  passage:{ title:'A cleaner beach', text:'Every month, our class goes to the beach to pick up rubbish. Plastic bottles and bags are a big problem because they pollute the sea. We also recycle what we can. Small actions can protect the environment and help sea animals.',
    qs:[['rubbish',['things you throw away','a type of sand','a sea animal'],0],['recycle',['use old things to make new things','buy new things','break things'],0],['protect',['keep something safe','make something dirty','take something away'],0]] },
  rows:`pollution|noun|pəˈluːʃn|ô nhiễm|dirty or harmful things in the air, water or land|Pollution in big cities is a serious problem.|air pollution;water pollution||pollute (v), polluted (adj)|A2
recycle|verb|ˌriːˈsaɪkl|tái chế|to use old things to make new things|We recycle paper and plastic at home.|recycle plastic;recycle bottles|reuse|recycling (n)|A2
rubbish|noun|ˈrʌbɪʃ|rác|things that you throw away|Please put your rubbish in the bin.|throw away rubbish;pick up rubbish|waste;litter||A2
climate|noun|ˈklaɪmət|khí hậu|the usual weather in a place|The climate here is hot and wet.|hot climate;climate change|||A2
protect|verb|prəˈtekt|bảo vệ|to keep something safe|We must protect the forests.|protect the environment;protect wildlife|save;defend|protection (n)|A2
waste|verb|weɪst|lãng phí|to use too much of something without need|Don't waste water when you brush your teeth.|waste water;waste time||waste (n)|A2
flood|noun|flʌd|lũ lụt|a lot of water covering dry land|The flood destroyed many houses.|heavy flood;flood warning||flood (v)|A2
forest|noun|ˈfɒrɪst|rừng|a large area covered with trees|Many animals live in the forest.|tropical forest;cut down a forest|woods||A2
plastic|noun|ˈplæstɪk|nhựa|a light material used to make bottles and bags|Plastic bags can harm sea animals.|plastic bag;plastic bottle||plastic (adj)|A2
global warming|noun|ˌɡləʊbl ˈwɔːmɪŋ|sự nóng lên toàn cầu|the slow rise in the Earth's temperature|Global warming is melting the ice at the poles.|fight global warming;cause of global warming|||B1
energy|noun|ˈenədʒi|năng lượng|power that makes machines work|Solar panels make clean energy from the sun.|save energy;solar energy|power|energetic (adj)|B1
endangered|adjective|ɪnˈdeɪndʒəd|có nguy cơ tuyệt chủng|in danger of disappearing forever|The tiger is an endangered animal.|endangered species;endangered animal|threatened|danger (n), endanger (v)|B1
renewable|adjective|rɪˈnjuːəbl|có thể tái tạo|able to be used again and again|Wind is a renewable source of energy.|renewable energy;renewable resource||renew (v)|B1
natural resources|noun|ˌnætʃrəl rɪˈsɔːsɪz|tài nguyên thiên nhiên|useful things from nature, such as water and oil|We should use natural resources carefully.|protect natural resources;use up natural resources|||B1
reduce|verb|rɪˈdjuːs|giảm|to make something smaller or less|We can reduce pollution by using bicycles.|reduce pollution;reduce waste|decrease;cut|reduction (n)|B1` },
{ id:'health', name:'Health and Lifestyle', vi:'Sức khỏe và lối sống', code:'HL', desc:'Feeling well, healthy habits and common illnesses.',
  passage:{ title:'Feeling better', text:'Last week Nam had a bad cough and a headache. The doctor gave him some medicine and told him to rest. He slept a lot and ate healthy food. After five days, he recovered and went back to school.',
    qs:[['headache',['a pain in your head','a pain in your leg','a cold drink'],0],['medicine',['something you take to get better','a kind of food','a school subject'],0],['recovered',['became well again','became more tired','went to hospital'],0]] },
  rows:`healthy|adjective|ˈhelθi|khỏe mạnh, lành mạnh|good for your body|Fruit and vegetables are healthy snacks.|healthy diet;healthy lifestyle|well|health (n)|A2
exercise|noun|ˈeksəsaɪz|bài tập thể dục|physical activity that keeps you fit|Regular exercise makes you feel better.|do exercise;take exercise|workout|exercise (v)|A2
sleep|noun|sliːp|giấc ngủ|the time when your eyes are closed and you rest|Teenagers need eight hours of sleep.|get enough sleep;a good night's sleep|rest|sleep (v), sleepy (adj)|A2
headache|noun|ˈhedeɪk|đau đầu|a pain in your head|I have a headache, so I'm going to lie down.|have a headache;bad headache|||A2
medicine|noun|ˈmedsn|thuốc|something you take to get better|Take this medicine twice a day.|take medicine;cough medicine|drug|medical (adj)|A2
relax|verb|rɪˈlæks|thư giãn|to rest and feel calm|I relax by listening to music.|relax at home;relax after work|chill out|relaxed (adj), relaxation (n)|A2
habit|noun|ˈhæbɪt|thói quen|something you do often without thinking|Brushing your teeth is a good habit.|good habit;bad habit|routine||A2
cough|noun|kɒf|cơn ho|a sudden noise when air comes out of your throat|I have a bad cough and a sore throat.|bad cough;cough syrup||cough (v)|A2
vitamin|noun|ˈvɪtəmɪn|vitamin|a natural substance in food that keeps you healthy|Oranges are full of vitamin C.|take vitamins;vitamin C|||A2
stress|noun|stres|căng thẳng|a feeling of worry that makes you tense|Exams cause a lot of stress.|reduce stress;suffer from stress|pressure|stressed (adj)|B1
diet|noun|ˈdaɪət|chế độ ăn|the food that you usually eat|A balanced diet includes fruit and vegetables.|balanced diet;go on a diet|||B1
fit|adjective|fɪt|cân đối, khỏe|strong and healthy|He plays football to keep fit.|keep fit;get fit|in shape|fitness (n)|B1
injury|noun|ˈɪndʒəri|chấn thương|damage to a part of the body|She had a knee injury last year.|serious injury;suffer an injury||injure (v)|B1
recover|verb|rɪˈkʌvə|hồi phục|to become well again after being ill|It took him a week to recover from the flu.|recover from an illness;recover quickly|get better|recovery (n)|B1
mental health|noun|ˌmentl ˈhelθ|sức khỏe tinh thần|the condition of your mind and feelings|Talking to friends is good for your mental health.|improve mental health;look after your mental health|||B1` },
{ id:'food', name:'Food and Nutrition', vi:'Ẩm thực và dinh dưỡng', code:'FN', desc:'Meals, cooking, tastes and healthy eating.',
  passage:{ title:'Grandma\'s soup', text:'My grandmother makes a delicious noodle soup. The main ingredient is chicken, and she adds fresh vegetables. She uses an old family recipe. The soup is a little spicy, but it is also nutritious, so we all eat a big portion.',
    qs:[['ingredient',['one of the foods in a dish','a kitchen tool','a type of restaurant'],0],['spicy',['having a strong, hot taste','very sweet','very cold'],0],['nutritious',['good for your body','bad for your teeth','difficult to cook'],0]] },
  rows:`breakfast|noun|ˈbrekfəst|bữa sáng|the first meal of the day|I usually have bread and eggs for breakfast.|have breakfast;skip breakfast|||A2
delicious|adjective|dɪˈlɪʃəs|ngon|tasting very good|The soup was delicious.|delicious meal;taste delicious|tasty||A2
vegetable|noun|ˈvedʒtəbl|rau củ|a plant that you eat, like carrots or beans|Eat more vegetables and less sugar.|fresh vegetables;boiled vegetables||vegetarian (adj, n)|A2
spicy|adjective|ˈspaɪsi|cay|having a strong, hot taste|I can't eat spicy food.|spicy food;spicy sauce|hot|spice (n)|A2
snack|noun|snæk|đồ ăn vặt|a small amount of food between meals|I eat a banana as a snack after school.|healthy snack;have a snack|||A2
sugar|noun|ˈʃʊɡə|đường|a sweet white substance put in food and drinks|Too much sugar is bad for your teeth.|add sugar;cut down on sugar||sugary (adj)|A2
fast food|noun|ˌfɑːst ˈfuːd|đồ ăn nhanh|food that is made and served quickly|Fast food is cheap, but it is not very healthy.|eat fast food;fast food restaurant|||A2
hungry|adjective|ˈhʌŋɡri|đói|wanting to eat|I'm hungry because I missed lunch.|feel hungry;get hungry|starving|hunger (n)|A2
ingredient|noun|ɪnˈɡriːdiənt|nguyên liệu|one of the foods you use to make a dish|Rice is the main ingredient of this dish.|main ingredient;fresh ingredients|||B1
recipe|noun|ˈresəpi|công thức nấu ăn|instructions for cooking a dish|My grandmother gave me her recipe for noodle soup.|follow a recipe;family recipe|||B1
fry|verb|fraɪ|chiên, rán|to cook food in hot oil|Fry the onions for two minutes.|fry an egg;fry in oil||fried (adj)|B1
protein|noun|ˈprəʊtiːn|chất đạm|a substance in meat, eggs and beans that helps your body grow|Fish and eggs are good sources of protein.|rich in protein;source of protein|||B1
bake|verb|beɪk|nướng (bánh)|to cook food in an oven|She likes to bake cakes at the weekend.|bake a cake;bake bread||baker (n), bakery (n)|B1
portion|noun|ˈpɔːʃn|khẩu phần|the amount of food for one person|The portions at this restaurant are very big.|large portion;small portion|serving||B1
nutritious|adjective|njuˈtrɪʃəs|bổ dưỡng|containing things that are good for your body|Beans are cheap and nutritious.|nutritious food;nutritious meal|healthy|nutrition (n)|B1` },
{ id:'travel', name:'Travel and Tourism', vi:'Du lịch', code:'TT', desc:'Trips, hotels, airports and sightseeing.',
  passage:{ title:'A trip to Hue', text:'Last summer we booked a trip to Hue. We packed our luggage and checked our passports. The journey took six hours by train. In the city, we went sightseeing every day, and I bought a small souvenir for my mother.',
    qs:[['luggage',['the bags you take on a trip','a type of train','a hotel room'],0],['journey',['the act of travelling to a place','a holiday photo','a tourist map'],0],['souvenir',['something you buy to remember a place','a kind of ticket','a local food'],0]] },
  rows:`passport|noun|ˈpɑːspɔːt|hộ chiếu|an official document you need to travel abroad|Don't forget your passport at the airport.|renew a passport;show your passport|||A2
luggage|noun|ˈlʌɡɪdʒ|hành lý|the bags and cases you take on a trip|My luggage is very heavy.|carry luggage;pack luggage|baggage||A2
ticket|noun|ˈtɪkɪt|vé|a piece of paper that lets you travel or enter a place|I bought two train tickets online.|buy a ticket;book a ticket|||A2
book|verb|bʊk|đặt chỗ|to arrange to have a hotel room or ticket|We booked a hotel near the beach.|book a room;book in advance|reserve|booking (n)|A2
sightseeing|noun|ˈsaɪtsiːɪŋ|tham quan|visiting interesting places as a tourist|We went sightseeing in Hue.|go sightseeing;sightseeing tour||sight (n)|A2
tourist|noun|ˈtʊərɪst|khách du lịch|a person who visits a place for fun|Thousands of tourists visit Ha Long Bay every year.|tourist attraction;foreign tourist|visitor|tourism (n)|A2
journey|noun|ˈdʒɜːni|chuyến đi|the act of travelling from one place to another|The journey from Vinh to Hanoi takes six hours.|a long journey;make a journey|trip||A2
map|noun|mæp|bản đồ|a drawing that shows where places are|Let's look at the map to find the hotel.|read a map;city map|||A2
accommodation|noun|əˌkɒməˈdeɪʃn|chỗ ở|a place to stay while travelling|The accommodation includes breakfast.|find accommodation;cheap accommodation|||B1
destination|noun|ˌdestɪˈneɪʃn|điểm đến|the place where you are going|Da Nang is a popular holiday destination.|holiday destination;reach your destination|||B1
abroad|adverb|əˈbrɔːd|ở nước ngoài|in or to another country|She wants to study abroad.|travel abroad;live abroad|overseas||B1
departure|noun|dɪˈpɑːtʃə|sự khởi hành|the time when a plane or train leaves|The departure time is 9:30.|departure time;departure gate||depart (v)|B1
delay|noun|dɪˈleɪ|sự chậm trễ|a time when something happens later than planned|There was a two-hour delay at the airport.|long delay;flight delay||delay (v)|B1
souvenir|noun|ˌsuːvəˈnɪə|quà lưu niệm|something you buy to remember a place|I bought a small souvenir for my mother.|buy a souvenir;souvenir shop|||B1
check in|phrasal verb|ˌtʃek ˈɪn|làm thủ tục nhận phòng / lên máy bay|to tell the hotel or airport that you have arrived|We check in at the airport two hours before the flight.|check in online;check in at the hotel|register|check-in (n)|B1` },
{ id:'technology', name:'Technology', vi:'Công nghệ', code:'TC', desc:'Computers, phones, the internet and apps.',
  passage:{ title:'A new app', text:'Linh got a new laptop for her birthday. She wanted to download a free app to learn English online. First she created a strong password. Then she charged her laptop and updated the software. Now she studies with it every evening.',
    qs:[['download',['copy a file from the internet to your device','send a letter','turn off a computer'],0],['password',['a secret word for your account','a kind of website','a computer screen'],0],['updated',['made newer by adding changes','took away completely','copied to a friend'],0]] },
  rows:`laptop|noun|ˈlæptɒp|máy tính xách tay|a small computer that you can carry|I take my laptop to the library.|use a laptop;laptop bag|notebook||A2
download|verb|ˌdaʊnˈləʊd|tải xuống|to copy a file from the internet to your device|You can download the app for free.|download a file;download music||upload (opposite)|A2
password|noun|ˈpɑːswɜːd|mật khẩu|a secret word that lets you use an account|Never tell anyone your password.|change your password;strong password|||A2
website|noun|ˈwebsaɪt|trang web|a place on the internet with information|The school website has all the class news.|visit a website;official website|site||A2
screen|noun|skriːn|màn hình|the flat part of a phone or computer where you see pictures|Don't look at the screen for too long.|computer screen;screen time|||A2
online|adjective|ˌɒnˈlaɪn|trực tuyến|connected to the internet|I take an online English class.|online shopping;online course|||A2
charge|verb|tʃɑːdʒ|sạc pin|to put electricity into a battery|I need to charge my phone.|charge a phone;charge the battery||charger (n)|A2
social media|noun|ˌsəʊʃl ˈmiːdiə|mạng xã hội|websites and apps where people share things|Many teenagers spend hours on social media.|use social media;social media account|||A2
device|noun|dɪˈvaɪs|thiết bị|a machine made for a special purpose|A phone is a useful device for learning.|electronic device;mobile device|gadget||B1
software|noun|ˈsɒftweə|phần mềm|programs that a computer uses|This software helps you learn new words.|install software;free software|program||B1
invent|verb|ɪnˈvent|phát minh|to make something new for the first time|Who invented the telephone?|invent a machine;invent something|create|invention (n), inventor (n)|B1
update|verb|ʌpˈdeɪt|cập nhật|to make something newer by adding changes|Please update the app before you start.|update software;update an app||update (n)|B1
data|noun|ˈdeɪtə|dữ liệu|facts and numbers stored on a computer|The app saves your data safely.|personal data;store data|information||B1
attachment|noun|əˈtætʃmənt|tệp đính kèm|a file you send with an email|I sent my homework as an attachment.|open an attachment;send an attachment||attach (v)|B1
artificial intelligence|noun|ˌɑːtɪfɪʃl ɪnˈtelɪdʒəns|trí tuệ nhân tạo|computer systems that can do things people usually do|Artificial intelligence can translate languages quickly.|use artificial intelligence;artificial intelligence tools|AI||B1` },
{ id:'family', name:'Family and Relationships', vi:'Gia đình và các mối quan hệ', code:'FR', desc:'Family members, friends and getting along.',
  passage:{ title:'Family weekend', text:'At the weekend, my cousin and my grandparents visit our house. I get on with all my relatives, but sometimes my brother and I argue about small things. Mum always says that friendship and family are important, so we say sorry quickly.',
    qs:[['cousin',['a child of your uncle or aunt','your mother\'s mother','a friend from school'],0],['get on with',['have a good relationship with','argue with','live far from'],0],['argue',['speak angrily because you disagree','laugh together','speak very quietly'],0]] },
  rows:`grandparent|noun|ˈɡrænpeərənt|ông / bà|the parent of your mother or father|My grandparents live in the countryside.|visit your grandparents;grandparent's house||grandmother, grandfather|A2
cousin|noun|ˈkʌzn|anh / chị / em họ|a child of your uncle or aunt|My cousin is the same age as me.|close cousin;visit a cousin|||A2
neighbour|noun|ˈneɪbə|hàng xóm|a person who lives near you|Our neighbour is very friendly.|next-door neighbour;friendly neighbour||neighbourhood (n)|A2
marry|verb|ˈmæri|kết hôn|to become someone's husband or wife|They married in 2015.|marry someone;get married||marriage (n), married (adj)|A2
look after|phrasal verb|ˌlʊk ˈɑːftə|chăm sóc|to take care of someone|She looks after her little brother after school.|look after children;look after a pet|take care of||A2
friendship|noun|ˈfrendʃɪp|tình bạn|a relationship between friends|Our friendship is very important to me.|close friendship;lifelong friendship||friend (n)|A2
invite|verb|ɪnˈvaɪt|mời|to ask someone to come to an event|I invited all my classmates to my birthday party.|invite someone to a party;invite a friend||invitation (n)|A2
polite|adjective|pəˈlaɪt|lịch sự|having good manners|It is polite to say thank you.|polite to someone;polite request|well-mannered|impolite (opposite), politely (adv)|A2
relative|noun|ˈrelətɪv|họ hàng|a person in your family|All my relatives come to our house at Tet.|close relative;distant relative||relation (n)|B1
get on with|phrasal verb|ˌɡet ˈɒn wɪð|hòa thuận với|to have a good relationship with someone|I get on with my sister very well.|get on well with;get on with colleagues|||B1
argue|verb|ˈɑːɡjuː|cãi nhau|to speak angrily to someone who disagrees|My brother and I sometimes argue about the TV.|argue with someone;argue about money|quarrel|argument (n)|B1
trust|verb|trʌst|tin tưởng|to believe that someone is honest|I trust my best friend with my secrets.|trust someone;trust your instincts|rely on|trust (n)|B1
sibling|noun|ˈsɪblɪŋ|anh chị em ruột|a brother or sister|I have two siblings, a brother and a sister.|have siblings;older sibling|||B1
generation|noun|ˌdʒenəˈreɪʃn|thế hệ|all people of about the same age in a family or society|Three generations live in this house.|older generation;younger generation|||B1
support|verb|səˈpɔːt|ủng hộ, hỗ trợ|to help someone and show you care|My parents always support my decisions.|support a friend;support your family|help|support (n), supportive (adj)|B1` },
{ id:'daily', name:'Daily Life', vi:'Cuộc sống hằng ngày', code:'DL', desc:'Routines, chores and everyday activities.',
  passage:{ title:'A busy morning', text:'Huy wakes up at six every day. He takes a quick shower and gets dressed. Then he tidies his room and eats breakfast. If he is late, he has to rush to catch the bus. After school, he does his chores before dinner.',
    qs:[['tidies',['makes a place neat','makes a place dirty','leaves a place'],0],['rush',['hurry','walk slowly','sit down'],0],['chores',['small jobs at home','school lessons','free-time games'],0]] },
  rows:`routine|noun|ruːˈtiːn|thói quen hằng ngày|the things you do every day|My morning routine takes thirty minutes.|daily routine;morning routine|||A2
wake up|phrasal verb|ˌweɪk ˈʌp|thức dậy|to stop sleeping|I wake up at six o'clock every morning.|wake up early;wake up late|get up||A2
late|adjective|leɪt|muộn, trễ|after the usual or planned time|Sorry I'm late for class.|be late for;arrive late||lately (adv)|A2
tidy|verb|ˈtaɪdi|dọn dẹp|to make a place neat|Please tidy your room before dinner.|tidy up;tidy your room|clean|tidy (adj)|A2
shower|noun|ˈʃaʊə|vòi hoa sen, việc tắm|a wash under water falling from above|I take a cold shower after sport.|take a shower;have a shower|||A2
get dressed|phrase|ˌɡet ˈdrest|mặc quần áo|to put on your clothes|I get dressed and then have breakfast.|get dressed quickly;get dressed for school|||A2
bored|adjective|bɔːd|chán|feeling tired because something is not interesting|I was bored during the long meeting.|get bored;feel bored|tired of|boring (adj), boredom (n)|A2
spare time|noun|ˌspeə ˈtaɪm|thời gian rảnh|time when you are not working or studying|In my spare time, I read comics.|in your spare time;spare time activity|free time||A2
commute|verb|kəˈmjuːt|đi làm / đi học hằng ngày|to travel regularly between home and work or school|She commutes to school by bus.|commute to work;commute by train||commuter (n)|B1
chore|noun|tʃɔː|việc nhà|a small job you do at home|My chore is washing the dishes.|do the chores;household chores|housework||B1
appointment|noun|əˈpɔɪntmənt|cuộc hẹn|an arrangement to meet someone at a certain time|I have a dentist appointment at four.|make an appointment;miss an appointment|meeting||B1
rush|verb|rʌʃ|vội vã|to hurry|We had to rush to catch the bus.|rush home;rush to school|hurry|rush hour (n)|B1
schedule|noun|ˈʃedjuːl|lịch trình|a plan of things to do and the times to do them|I have a busy schedule this week.|busy schedule;daily schedule|timetable||B1
neighbourhood|noun|ˈneɪbəhʊd|khu phố|the area around where you live|It is a quiet neighbourhood with a small park.|quiet neighbourhood;local neighbourhood|area||B1
laundry|noun|ˈlɔːndri|quần áo cần giặt|clothes that need washing|I do the laundry on Sundays.|do the laundry;laundry basket|washing||B1` },
{ id:'hobbies', name:'Hobbies and Entertainment', vi:'Sở thích và giải trí', code:'HE', desc:'Free time, music, films and games.',
  passage:{ title:'My hobby', text:'My hobby is photography. I joined a school club last year, and I am keen to learn new skills. Last month our club held an exhibition. A large audience came, and many people said they were interested in our photos.',
    qs:[['exhibition',['a public show of art or photos','a school exam','a sports match'],0],['audience',['the people who watch a show','the people who make a show','a type of camera'],0],['keen',['very interested','very tired','very afraid'],0]] },
  rows:`hobby|noun|ˈhɒbi|sở thích|something you enjoy doing in your free time|Painting is my favourite hobby.|have a hobby;take up a hobby|pastime||A2
collect|verb|kəˈlekt|sưu tầm|to get things of the same type and keep them|He collects old coins.|collect stamps;collect coins||collection (n), collector (n)|A2
concert|noun|ˈkɒnsət|buổi hòa nhạc|a show where musicians play music|We went to a rock concert last night.|go to a concert;live concert|||A2
cartoon|noun|kɑːˈtuːn|phim hoạt hình|a film made from drawings|Children love watching cartoons on Sunday morning.|watch cartoons;cartoon character|||A2
board game|noun|ˈbɔːd ɡeɪm|trò chơi cờ bàn|a game played on a special board|We play a board game after dinner.|play a board game;board game night|||A2
enjoy|verb|ɪnˈdʒɔɪ|thích, tận hưởng|to like doing something|I enjoy swimming in the summer.|enjoy yourself;enjoy a film|like|enjoyable (adj), enjoyment (n)|A2
interested|adjective|ˈɪntrəstɪd|quan tâm, hứng thú|wanting to know more about something|She is interested in photography.|be interested in;get interested|keen|interest (n), interesting (adj)|A2
relaxing|adjective|rɪˈlæksɪŋ|thư giãn|making you feel calm|Gardening is very relaxing.|relaxing music;relaxing holiday|calming|relax (v)|A2
join|verb|dʒɔɪn|tham gia|to become a member of a group|I want to join the school music club.|join a club;join a team|take part in||A2
skill|noun|skɪl|kỹ năng|an ability to do something well|Cooking is a useful skill.|learn a skill;useful skill|ability|skilful (adj)|A2
perform|verb|pəˈfɔːm|biểu diễn|to do something in front of an audience|The students will perform a play on Friday.|perform on stage;perform a song|act|performance (n), performer (n)|B1
keen|adjective|kiːn|ham mê|very interested in something|He is keen on playing chess.|keen on;keen to learn|enthusiastic||B1
audience|noun|ˈɔːdiəns|khán giả|the people who watch or listen to a show|The audience clapped loudly.|large audience;young audience|viewers||B1
exhibition|noun|ˌeksɪˈbɪʃn|triển lãm|a public show of art or interesting things|The art exhibition opens next week.|visit an exhibition;photo exhibition|show|exhibit (v)|B1
challenge|noun|ˈtʃælɪndʒ|thử thách|something difficult that tests your ability|Learning to play the guitar is a big challenge.|face a challenge;big challenge||challenging (adj)|B1` },
{ id:'work', name:'Work and Careers', vi:'Công việc và nghề nghiệp', code:'WC', desc:'Jobs, interviews, colleagues and money.',
  passage:{ title:'A first job', text:'Tam applied for a part-time job at a café. At the interview, the manager asked about his experience. He had worked as a helper last summer, so he got the job. Now he earns some money and meets new colleagues every week.',
    qs:[['applied',['asked formally for a job','left a job','lost a job'],0],['experience',['knowledge from doing a job','a kind of salary','a work uniform'],0],['colleagues',['people you work with','people you teach','people you meet on holiday'],0]] },
  rows:`job|noun|dʒɒb|công việc|the work that you do to earn money|My father has a job in a bank.|get a job;full-time job|work||A2
interview|noun|ˈɪntəvjuː|buổi phỏng vấn|a formal meeting to ask someone about a job|I have a job interview tomorrow morning.|job interview;attend an interview||interview (v)|A2
manager|noun|ˈmænɪdʒə|quản lý|a person who is in charge of a team or shop|The manager asked us to start early.|office manager;talk to the manager|boss|manage (v), management (n)|A2
part-time|adjective|ˌpɑːt ˈtaɪm|bán thời gian|for only some hours of the day or week|He has a part-time job at a café.|part-time job;work part-time||full-time (opposite)|A2
earn|verb|ɜːn|kiếm (tiền)|to get money for work|She earns enough money to pay her rent.|earn money;earn a living|make money|earnings (n)|A2
meeting|noun|ˈmiːtɪŋ|cuộc họp|an event where people talk about work|We have a meeting every Monday morning.|have a meeting;attend a meeting||meet (v)|A2
uniform|noun|ˈjuːnɪfɔːm|đồng phục|special clothes worn by people at work or school|Nurses wear a blue uniform.|wear a uniform;school uniform|||A2
salary|noun|ˈsæləri|lương|money you receive every month for your work|The salary is good, but the hours are long.|high salary;monthly salary|pay||B1
colleague|noun|ˈkɒliːɡ|đồng nghiệp|a person you work with|I have lunch with my colleagues every day.|friendly colleague;work with colleagues|co-worker||B1
career|noun|kəˈrɪə|sự nghiệp|the job or jobs you do during your life|She wants a career in medicine.|choose a career;career plan|profession||B1
apply|verb|əˈplaɪ|nộp đơn, xin việc|to ask for a job or a place formally|He applied for a job at a hotel.|apply for a job;apply online||application (n), applicant (n)|B1
experience|noun|ɪkˈspɪəriəns|kinh nghiệm|knowledge you get from doing a job|She has two years of experience as a nurse.|work experience;gain experience||experienced (adj)|B1
employee|noun|ɪmˈplɔɪiː|nhân viên|a person who works for a company|The company has fifty employees.|new employee;company employee|worker|employ (v), employer (n)|B1
deadline|noun|ˈdedlaɪn|hạn chót|the last time you can finish something|The deadline for the report is Friday.|meet a deadline;miss a deadline|||B1
retire|verb|rɪˈtaɪə|nghỉ hưu|to stop working because of age|My grandfather retired when he was sixty-five.|retire early;retire from work||retirement (n)|B1` },
{ id:'transport', name:'Transportation', vi:'Giao thông và phương tiện', code:'TR', desc:'Buses, trains, roads and getting around.',
  passage:{ title:'Going to school', text:'Every morning, I wait at the bus stop near my house. At rush hour there is heavy traffic, so the bus is often late. Today it was delayed by twenty minutes because of a traffic jam. I got off near school and walked the rest of the way.',
    qs:[['traffic',['cars and vehicles on a road','a kind of ticket','people in a bus'],0],['delayed',['later than planned','faster than usual','cancelled forever'],0],['got off',['left a bus or train','entered a bus','missed a bus'],0]] },
  rows:`bus stop|noun|ˈbʌs stɒp|trạm xe buýt|a place where buses stop for passengers|I wait at the bus stop every morning.|wait at the bus stop;near the bus stop|||A2
traffic|noun|ˈtræfɪk|giao thông|the cars and other vehicles on a road|There is a lot of traffic at five o'clock.|heavy traffic;traffic jam|||A2
traffic jam|noun|ˈtræfɪk dʒæm|tắc đường|a long line of cars that cannot move|We were stuck in a traffic jam for an hour.|get stuck in a traffic jam;cause a traffic jam|||A2
platform|noun|ˈplætfɔːm|sân ga|the place where you wait for a train|The train leaves from platform 3.|train platform;wait on the platform|||A2
driver|noun|ˈdraɪvə|tài xế|a person who drives a vehicle|The bus driver was very helpful.|taxi driver;careful driver||drive (v)|A2
cycle|verb|ˈsaɪkl|đi xe đạp|to ride a bicycle|I cycle to school when the weather is good.|cycle to work;cycle to school|bike|cyclist (n)|A2
petrol|noun|ˈpetrəl|xăng|a liquid fuel for cars|Petrol is getting more expensive.|fill up with petrol;petrol station|gas||A2
helmet|noun|ˈhelmɪt|mũ bảo hiểm|a hard hat that protects your head|Always wear a helmet when you ride a motorbike.|wear a helmet;safety helmet|||A2
get off|phrasal verb|ˌɡet ˈɒf|xuống (xe)|to leave a bus, train or plane|Get off at the next stop.|get off the bus;get off at the next stop||get on (opposite)|A2
fare|noun|feə|giá vé|the money you pay for a journey|The bus fare is only five thousand dong.|pay a fare;bus fare|||B1
public transport|noun|ˌpʌblɪk ˈtrænspɔːt|phương tiện công cộng|buses, trains and other transport for everyone|Public transport is cheaper than a taxi.|use public transport;by public transport|||B1
pedestrian|noun|pəˈdestriən|người đi bộ|a person who walks in a town or city|Pedestrians must wait for the green light.|careful pedestrian;pedestrian crossing|walker||B1
delayed|adjective|dɪˈleɪd|bị hoãn, trễ|later than planned|My train is delayed by twenty minutes.|delayed flight;delayed train|late|delay (n, v)|B1
direction|noun|dəˈrekʃn|hướng đi|the way that you go to get somewhere|Can you give me directions to the station?|ask for directions;in the right direction|||B1
crossroads|noun|ˈkrɒsrəʊdz|ngã tư|a place where two roads meet|Turn left at the crossroads.|at the crossroads;a busy crossroads|junction||B1` },
{ id:'shopping', name:'Shopping', vi:'Mua sắm', code:'SH', desc:'Shops, prices, clothes and paying.',
  passage:{ title:'A bargain', text:'There was a big sale at the shopping centre. Lan tried on a jacket, but it was too small, so she asked for a larger size. The price was low because of a discount. She paid in cash and kept the receipt in her bag.',
    qs:[['discount',['a lower price than usual','a very high price','a free gift'],0],['receipt',['a paper that shows you paid','a shopping bag','a shop assistant'],0],['tried on',['put on clothes to see if they fit','took clothes off the shelf','washed some clothes'],0]] },
  rows:`price|noun|praɪs|giá|the amount of money you pay for something|The price of this jacket is too high.|high price;low price|cost||A2
cheap|adjective|tʃiːp|rẻ|not costing much money|This shirt is cheap and good.|cheap price;cheap hotel|inexpensive||A2
expensive|adjective|ɪkˈspensɪv|đắt|costing a lot of money|Fresh fruit is expensive in winter.|expensive car;very expensive|costly|expense (n)|A2
customer|noun|ˈkʌstəmə|khách hàng|a person who buys things in a shop|The shop assistant helped the customer.|regular customer;satisfied customer|client||A2
try on|phrasal verb|ˌtraɪ ˈɒn|mặc thử|to put on clothes to see if they fit|Can I try on this dress?|try on clothes;try on shoes|||A2
size|noun|saɪz|cỡ, kích cỡ|how big or small something is|Do you have this shirt in a larger size?|shoe size;what size|||A2
queue|noun|kjuː|hàng người xếp hàng|a line of people waiting|There was a long queue at the supermarket.|join the queue;a long queue|line|queue (v)|A2
sale|noun|seɪl|đợt giảm giá|a time when shops sell things at lower prices|The winter sale starts tomorrow.|on sale;summer sale|||A2
cash|noun|kæʃ|tiền mặt|money in coins and notes|Do you want to pay by cash or by card?|pay by cash;in cash|||A2
discount|noun|ˈdɪskaʊnt|giảm giá|a lower price than usual|There is a ten percent discount on shoes.|get a discount;give a discount|reduction||B1
receipt|noun|rɪˈsiːt|hóa đơn|a paper that shows you paid for something|Keep the receipt in case you want to return it.|get a receipt;keep the receipt|||B1
bargain|noun|ˈbɑːɡɪn|món hời|something you buy for less than its usual price|At only ten dollars, this bag is a bargain.|a real bargain;find a bargain|good deal||B1
refund|noun|ˈriːfʌnd|tiền hoàn lại|money that a shop gives back to you|I asked for a refund because the phone was broken.|get a refund;ask for a refund||refund (v)|B1
afford|verb|əˈfɔːd|đủ khả năng chi trả|to have enough money to buy something|I can't afford a new laptop.|can afford;afford to buy||affordable (adj)|B1
brand|noun|brænd|thương hiệu|the name of a product made by a company|This is a famous brand of trainers.|famous brand;popular brand|||B1` },
{ id:'cities', name:'Cities and Countryside', vi:'Thành phố và nông thôn', code:'CC', desc:'Life in big cities, towns and villages.',
  passage:{ title:'City or village?', text:'My uncle lives in the city centre. It is crowded and noisy, but it is also lively, with many shops and modern buildings. My grandparents live in a small village. It is peaceful, and there is fresh air everywhere. I like both places.',
    qs:[['crowded',['full of people','very quiet','very clean'],0],['peaceful',['calm and quiet','dangerous and dark','busy and loud'],0],['lively',['full of life and energy','empty and dull','old and slow'],0]] },
  rows:`village|noun|ˈvɪlɪdʒ|làng|a very small town in the countryside|My grandparents live in a small village.|small village;village life|||A2
crowded|adjective|ˈkraʊdɪd|đông đúc|full of people|The market is crowded on Sundays.|crowded street;crowded bus|packed|crowd (n)|A2
noisy|adjective|ˈnɔɪzi|ồn ào|making a lot of sound|The city centre is too noisy for me.|noisy street;noisy neighbours|loud|noise (n)|A2
farm|noun|fɑːm|nông trại|land used for growing crops or keeping animals|They keep chickens and pigs on their farm.|work on a farm;family farm||farmer (n)|A2
city centre|noun|ˌsɪti ˈsentə|trung tâm thành phố|the main part of a city|The shops are in the city centre.|in the city centre;near the city centre|downtown||A2
fresh air|noun|ˌfreʃ ˈeə|không khí trong lành|clean, cool air outdoors|I like to walk in the park to get fresh air.|get some fresh air;breathe fresh air|||A2
modern|adjective|ˈmɒdn|hiện đại|new and using the latest ideas|The city has many modern buildings.|modern city;modern life|up-to-date||A2
peaceful|adjective|ˈpiːsfl|yên bình|calm and quiet|The countryside is peaceful and green.|peaceful place;peaceful life|quiet;calm|peace (n)|B1
skyscraper|noun|ˈskaɪskreɪpə|nhà chọc trời|a very tall building|Ho Chi Minh City has many skyscrapers.|tall skyscraper;glass skyscraper|||B1
suburb|noun|ˈsʌbɜːb|vùng ngoại ô|an area near the edge of a city|We live in a quiet suburb.|live in the suburbs;a quiet suburb||suburban (adj)|B1
population|noun|ˌpɒpjuˈleɪʃn|dân số|the number of people living in a place|The population of Hanoi is growing fast.|large population;growing population|||B1
facilities|noun|fəˈsɪlətiz|cơ sở vật chất, tiện ích|buildings or services for a particular use|The town has good sports facilities.|public facilities;sports facilities|amenities||B1
rural|adjective|ˈrʊərəl|thuộc nông thôn|connected with the countryside|Many people in rural areas grow rice.|rural area;rural life|||B1
lively|adjective|ˈlaɪvli|sôi động|full of life and energy|The street is lively at night.|lively city;lively market|busy||B1
cost of living|noun|ˌkɒst əv ˈlɪvɪŋ|chi phí sinh hoạt|the money you need for daily life|The cost of living is high in big cities.|high cost of living;rising cost of living|||B1` },
{ id:'society', name:'Society', vi:'Xã hội', code:'SO', desc:'Community, rules, traditions and helping others.',
  passage:{ title:'Helping the community', text:'In our town, volunteers help the elderly every weekend. They donate food and clean old houses. Some citizens also protest against pollution because they want a better place to live. Strong communities follow the rules and help each other.',
    qs:[['volunteers',['people who work without being paid','people who run the government','people who sell food'],0],['elderly',['old','young','sick'],0],['donate',['give money or things to help','sell things for money','throw things away'],0]] },
  rows:`culture|noun|ˈkʌltʃə|văn hóa|the customs and ideas of a group of people|I want to learn about Japanese culture.|local culture;learn about a culture||cultural (adj)|A2
tradition|noun|trəˈdɪʃn|truyền thống|a custom that continues for many years|Giving red envelopes at Tet is a tradition.|follow a tradition;family tradition|custom|traditional (adj)|A2
rule|noun|ruːl|quy tắc|an instruction about what you can or cannot do|Each school has its own rules.|follow the rules;break the rules|regulation||A2
festival|noun|ˈfestɪvl|lễ hội|a special time when people celebrate|The lantern festival is held every autumn.|music festival;traditional festival|celebration||A2
community|noun|kəˈmjuːnəti|cộng đồng|a group of people who live in the same area|Our community is raising money for a new library.|local community;community centre|||B1
volunteer|noun|ˌvɒlənˈtɪə|tình nguyện viên|a person who works without being paid|Volunteers help clean the beach every month.|work as a volunteer;volunteer work||volunteer (v)|B1
law|noun|lɔː|luật|a rule made by the government|It is against the law to drive without a licence.|break the law;obey the law|rule|lawyer (n)|B1
citizen|noun|ˈsɪtɪzn|công dân|a person who belongs to a country|Every citizen has the right to vote.|good citizen;citizen of a country||citizenship (n)|B1
poverty|noun|ˈpɒvəti|nghèo đói|the state of having very little money|Many programmes help families escape poverty.|live in poverty;fight poverty||poor (adj)|B1
government|noun|ˈɡʌvənmənt|chính phủ|the group of people who run a country|The government plans to build more schools.|local government;government policy||govern (v)|B1
equal|adjective|ˈiːkwəl|bình đẳng|having the same rights or value|All students should have equal chances.|equal rights;equal chance||equality (n)|B1
donate|verb|dəʊˈneɪt|quyên góp|to give money or things to help others|People donated warm clothes to the poor.|donate money;donate food|give|donation (n)|B1
crime|noun|kraɪm|tội phạm|an action that is against the law|Crime has fallen in our town.|reduce crime;commit a crime||criminal (n)|B1
elderly|adjective|ˈeldəli|lớn tuổi|old (used politely)|We should help elderly people cross the road.|elderly people;care for the elderly|old||B1
protest|verb|prəˈtest|phản đối, biểu tình|to show publicly that you disagree|Students protested against the new rule.|protest against;protest peacefully||protest (n), protester (n)|B1` },
{ id:'communication', name:'Communication', vi:'Giao tiếp', code:'CM', desc:'Speaking, writing, messages and expressing ideas.',
  passage:{ title:'A new language', text:'Anna is learning English. She cannot pronounce some words well, so she asks her teacher to explain them. She practises conversation with friends and sends short messages in English. Her teacher says she is becoming more fluent.',
    qs:[['pronounce',['say a word in a certain way','write a word down','translate a word'],0],['conversation',['a talk between people','a school test','a long letter'],0],['fluent',['able to speak easily','afraid to speak','able to read only'],0]] },
  rows:`message|noun|ˈmesɪdʒ|tin nhắn|a short piece of written or spoken information|I sent you a message this morning.|send a message;leave a message|text||A2
conversation|noun|ˌkɒnvəˈseɪʃn|cuộc trò chuyện|a talk between two or more people|We had a long conversation about our plans.|have a conversation;phone conversation|chat|converse (v)|A2
explain|verb|ɪkˈspleɪn|giải thích|to make something clear to someone|Can you explain this word to me?|explain a rule;explain clearly||explanation (n)|A2
opinion|noun|əˈpɪnjən|ý kiến|what you think about something|In my opinion, the film was too long.|in my opinion;share an opinion|view||A2
reply|verb|rɪˈplaɪ|trả lời|to answer someone|She replied to my email at once.|reply to an email;reply quickly|answer|reply (n)|A2
pronounce|verb|prəˈnaʊns|phát âm|to say a word in a particular way|How do you pronounce this word?|pronounce a word;pronounce clearly||pronunciation (n)|A2
email|noun|ˈiːmeɪl|thư điện tử|a message sent by computer|I write an email to my teacher every week.|send an email;check your email|||A2
express|verb|ɪkˈspres|bày tỏ|to show what you think or feel|It is hard to express my feelings in English.|express an opinion;express feelings||expression (n)|B1
whisper|verb|ˈwɪspə|thì thầm|to speak very quietly|Please whisper in the library.|whisper to someone;whisper softly|||B1
translate|verb|trænzˈleɪt|dịch|to change words from one language into another|Can you translate this sentence into Vietnamese?|translate into English;translate a text||translation (n), translator (n)|B1
mention|verb|ˈmenʃn|đề cập|to say something briefly|He mentioned that he was moving house.|mention a problem;as I mentioned|||B1
misunderstand|verb|ˌmɪsʌndəˈstænd|hiểu lầm|to not understand something correctly|Sorry, I always misunderstand his jokes.|misunderstand a message;misunderstand someone||misunderstanding (n)|B1
announce|verb|əˈnaʊns|thông báo|to tell people something officially|The teacher announced the test results.|announce a decision;announce the news||announcement (n)|B1
gesture|noun|ˈdʒestʃə|cử chỉ|a movement of the hand or head that has a meaning|A smile is a friendly gesture.|make a gesture;friendly gesture|||B1
fluent|adjective|ˈfluːənt|trôi chảy|able to speak a language easily|She speaks fluent English.|fluent English;fluent in French||fluency (n)|B1` },
{ id:'home', name:'House and Home', vi:'Nhà cửa', code:'HH', desc:'Rooms, furniture, housing and household things.',
  passage:{ title:'A new flat', text:'We moved house last month. Our new flat is spacious and has a small balcony. We bought some comfortable furniture and decorated the bedroom together. Dad repaired the old cupboard in the kitchen, so now everything is perfect.',
    qs:[['spacious',['having a lot of space','very small','very old'],0],['decorated',['made a place look nice','cleaned a place','sold a place'],0],['repaired',['fixed something broken','broke something','painted something'],0]] },
  rows:`bedroom|noun|ˈbedruːm|phòng ngủ|a room where you sleep|My bedroom is small but comfortable.|share a bedroom;tidy bedroom|||A2
kitchen|noun|ˈkɪtʃɪn|nhà bếp|a room where you cook|Mum is cooking in the kitchen.|in the kitchen;kitchen table|||A2
furniture|noun|ˈfɜːnɪtʃə|đồ nội thất|things like tables, chairs and beds|We need some new furniture for the living room.|buy furniture;wooden furniture|||A2
flat|noun|flæt|căn hộ|a set of rooms on one floor of a building|I live in a flat on the fifth floor.|live in a flat;rent a flat|apartment||A2
garden|noun|ˈɡɑːdn|vườn|a piece of land near a house with plants|We have a small garden with flowers.|in the garden;garden party|yard|gardening (n)|A2
comfortable|adjective|ˈkʌmftəbl|thoải mái|giving you a feeling of rest|This sofa is very comfortable.|comfortable chair;feel comfortable|cosy|comfort (n)|A2
cupboard|noun|ˈkʌbəd|tủ chén, tủ đựng đồ|a piece of furniture with doors for keeping things|The plates are in the cupboard.|kitchen cupboard;open the cupboard|||A2
rent|verb|rent|thuê (nhà)|to pay money to use a house or room|They rent a small flat near the university.|rent a flat;rent a room||rent (n)|B1
decorate|verb|ˈdekəreɪt|trang trí|to make a place look nice|We decorated the room with flowers.|decorate a room;decorate a tree||decoration (n)|B1
spacious|adjective|ˈspeɪʃəs|rộng rãi|having a lot of space|The new flat is bright and spacious.|spacious room;spacious house|roomy|space (n)|B1
appliance|noun|əˈplaɪəns|thiết bị gia dụng|a machine used in the home|A washing machine is a useful home appliance.|household appliance;kitchen appliance|||B1
move house|phrase|ˌmuːv ˈhaʊs|chuyển nhà|to go to live in a different home|We are going to move house next month.|plan to move house;move house soon|relocate||B1
balcony|noun|ˈbælkəni|ban công|a small place outside an upstairs window|I grow herbs on my balcony.|on the balcony;small balcony|||B1
repair|verb|rɪˈpeə|sửa chữa|to fix something that is broken|Dad repaired the broken chair.|repair a roof;repair a machine|fix|repair (n)|B1
electricity|noun|ɪˌlekˈtrɪsəti|điện|power for lights and machines|The electricity went off during the storm.|electricity bill;save electricity|power||B1` }
]};
