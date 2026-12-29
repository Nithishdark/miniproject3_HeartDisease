import pickle
import sys
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder


class Model:
    def __init__(self,path):
        try:
            df=pd.read_csv(path)
            # print(df.info())
            # print(df.describe())

         #data preprocessing/cleaning
            #there are probably no outliers
            #there are null values

            #"cigperday" column is related to "currentsmoker"
            #the idea is if not a smoker their cig count is zero and smokers are given median
            df.loc[df['currentSmoker'] == 0, 'cigsPerDay'] = 0 # Step 1: Assign 0 to non-smokers
            smoker_median = df.loc[# Step 2: Calculate median among smokers
                df['currentSmoker'] == 1,
                'cigsPerDay'
            ].median()
            df.loc[ # Step 3: Fill missing values among smokers
                (df['currentSmoker'] == 1) & (df['cigsPerDay'].isna()),
                'cigsPerDay'
            ] = smoker_median


         #separating input and target features
            self.X=df.drop("Heart_ stroke",axis=1)
            self.y=df["Heart_ stroke"]


         # Define column groups
            # we are separating columns according to their datatypes
            self.numeric_cols = [
                'age', 'cigsPerDay', 'totChol',
                'sysBP', 'diaBP', 'BMI',
                'heartRate', 'glucose'
            ]
            self.binary_cols = [
                'currentSmoker', 'BPMeds',
                'prevalentHyp', 'diabetes'
            ]
            self.categorical_cols = [
                'Gender', 'education', 'prevalentStroke'
            ]


         #preprocessing of those columns
            # Numerical preprocessing
            # iam going to insert null vals with median and perform scaling()
            self.numeric_pipeline = Pipeline([
                ('imputer', SimpleImputer(strategy='median')),
                ('scaler', StandardScaler())
            ])
            # Categorical preprocessing
            # i go with filling missing values with unknown , i dont want to use most_frequent to preserve dataquality
            self.categorical_pipeline = Pipeline([
                ('imputer', SimpleImputer(
                    strategy='constant',
                    fill_value='Unknown'
                )),
                ('encoder', OneHotEncoder(handle_unknown='ignore'))
            ])


         # Combine preprocessing
            self.preprocessor = ColumnTransformer([
                ('num', self.numeric_pipeline, self.numeric_cols),
                ('bin', SimpleImputer(strategy='most_frequent'), self.binary_cols),
                ('cat', self.categorical_pipeline, self.categorical_cols)
            ])
        except Exception as e:
            er_type, er_msg, er_lineno = sys.exc_info()
            print(f"Error is from : {er_lineno.tb_lineno} : due to : {er_type} : Reason : {er_msg}")

    def training(self):
        try:
            # Split dataset
            self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            self.X, self.y,
            test_size=0.2,
            random_state=42,
            stratify=self.y
            )
            # ml pipeline
            self.model=Pipeline([
                ('preprocessor',self.preprocessor),
                ('classifier',LogisticRegression(max_iter=1000,class_weight="balanced"))
            ])
            self.model.fit(self.X_train,self.y_train)

        except Exception as e:
            er_type, er_msg, er_lineno = sys.exc_info()
            print(f"Error is from : {er_lineno.tb_lineno} : due to : {er_type} : Reason : {er_msg}")


    def testing(self):
        try:
            self.y_pred = self.model.predict(self.X_test)
        except Exception as e:
            er_type, er_msg, er_lineno = sys.exc_info()
            print(f"Error is from : {er_lineno.tb_lineno} : due to : {er_type} : Reason : {er_msg}")


    def metrics(self):
        try:
            print("Accuracy:", accuracy_score(self.y_test, self.y_pred))
            print("\nConfusion Matrix:")
            print(confusion_matrix(self.y_test, self.y_pred))
            print("\nClassification Report:")
            print(classification_report(self.y_test, self.y_pred))
        except Exception as e:
            er_type, er_msg, er_lineno = sys.exc_info()
            print(f"Error is from : {er_lineno.tb_lineno} : due to : {er_type} : Reason : {er_msg}")

    def save_model(self):
        try:
            with open("logsitic_heartStroke.pkl", "wb") as f:
                pickle.dump(self.model, f)
        except Exception as e:
            er_type, er_msg, er_lineno = sys.exc_info()
            print(f"Error is from : {er_lineno.tb_lineno} : due to : {er_type} : Reason : {er_msg}")

if __name__=="__main__":
    try:
        datapath="dataset/heart_disease.csv"
        obj=Model(datapath)
        obj.training()
        obj.testing()
        obj.metrics()
        obj.save_model()
    except Exception as e:
        er_type,er_msg,er_lineno=sys.exc_info()
        print(f"Error is from : {er_lineno.tb_lineno} : due to : {er_type} : Reason : {er_msg}")